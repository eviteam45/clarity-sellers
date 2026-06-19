import { parseSSEBuffer } from "./connection";

export interface TransportHandlers {
  onOpen: () => void;
  onEvent: (data: string, id?: string) => void;
}

export interface Transport {

  connect(
    opts: { lastEventId: string | null; signal: AbortSignal } & TransportHandlers,
  ): Promise<void>;
}

class UnauthorizedError extends Error {
  readonly status = 401;
  constructor() {
    super("unauthorized");
  }
}

export function isUnauthorized(error: unknown): boolean {
  return (error as { status?: number } | undefined)?.status === 401;
}

export function createSseTransport(endpoint: string): Transport {
  return {
    async connect({ lastEventId, signal, onOpen, onEvent }) {
      const response = await fetch(endpoint, {
        headers: {
          Accept: "text/event-stream",
          ...(lastEventId ? { "Last-Event-ID": lastEventId } : {}),
        },
        cache: "no-store",
        signal,
      });
      if (response.status === 401) throw new UnauthorizedError();
      if (!response.ok || !response.body) {
        throw new Error(`realtime endpoint ${response.status}`);
      }
      onOpen();

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const { frames, rest } = parseSSEBuffer(buffer);
        buffer = rest;
        for (const frame of frames) onEvent(frame.data, frame.id);
      }
    },
  };
}

export function createWsTransport(url: string): Transport {
  return {
    connect({ lastEventId, signal, onOpen, onEvent }) {
      return new Promise<void>((resolve) => {
        let target = url;
        try {
          const u = new URL(url, window.location.origin);
          u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
          if (lastEventId) u.searchParams.set("lastEventId", lastEventId);
          target = u.toString();
        } catch {
        }
        const ws = new WebSocket(target);
        const onAbort = () => ws.close();
        signal.addEventListener("abort", onAbort);
        ws.onopen = () => onOpen();
        ws.onmessage = (event) => {
          if (typeof event.data === "string") onEvent(event.data);
        };
        ws.onclose = () => {
          signal.removeEventListener("abort", onAbort);
          resolve();
        };
      });
    },
  };
}

export function createTransport(): Transport {
  const wsUrl = process.env.NEXT_PUBLIC_REALTIME_WS_URL;
  return wsUrl ? createWsTransport(wsUrl) : createSseTransport("/api/realtime");
}
