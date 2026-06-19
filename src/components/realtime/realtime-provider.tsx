"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { applyEventToCache } from "@/lib/realtime/cache";
import { parseEvent, type RealtimeEvent } from "@/lib/realtime/events";
import { backoffDelay, type ConnectionStatus } from "@/lib/realtime/connection";
import { createTransport, isUnauthorized } from "@/lib/realtime/transport";
import { flags } from "@/lib/config/flags";
import { telemetry } from "@/lib/observability/telemetry";

type EventListener = (event: RealtimeEvent) => void;

interface RealtimeContextValue {
  status: ConnectionStatus;
  subscribe: (listener: EventListener) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function useRealtimeContext(): RealtimeContextValue {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error("Realtime hooks must be used within <RealtimeProvider>");
  }
  return ctx;
}

const CHANNEL_NAME = "clarity-realtime";
const ENDPOINT = "/api/realtime";
const LEADER_LOCK = "clarity-realtime-leader";

type BroadcastMessage =
  | { kind: "event"; event: RealtimeEvent }
  | { kind: "status"; status: ConnectionStatus };

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const listeners = useRef<Set<EventListener>>(new Set());

  const subscribe = useMemo(
    () => (listener: EventListener) => {
      listeners.current.add(listener);
      return () => {
        listeners.current.delete(listener);
      };
    },
    [],
  );

  useEffect(() => {

    if (!flags.realtimeEnabled) return;

    let disposed = false;
    const seen = new Set<string>();
    const wakeups = new Set<() => void>();
    const broadcast =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(CHANNEL_NAME)
        : null;

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(done, ms);
        function done() {
          clearTimeout(timer);
          wakeups.delete(done);
          resolve();
        }
        wakeups.add(done);
      });

    const wakeAll = () => {
      for (const wake of [...wakeups]) wake();
    };

    const applyLocally = (event: RealtimeEvent) => {
      if (seen.has(event.id)) return;
      seen.add(event.id);
      applyEventToCache(queryClient, event);
      for (const listener of listeners.current) listener(event);
    };

    const setLocalStatus = (next: ConnectionStatus) => {
      if (!disposed) setStatus(next);
    };

    if (broadcast) {
      broadcast.onmessage = (message: MessageEvent<BroadcastMessage>) => {
        const data = message.data;
        if (data.kind === "event") applyLocally(data.event);
        else setLocalStatus(data.status);
      };
    }

    const publishStatus = (next: ConnectionStatus) => {
      setLocalStatus(next);
      telemetry.breadcrumb("transport", `status: ${next}`);
      broadcast?.postMessage({ kind: "status", status: next });
    };

    const dispatch = (event: RealtimeEvent) => {
      applyLocally(event);
      broadcast?.postMessage({ kind: "event", event });
    };

    let activeAbort: AbortController | null = null;
    let lastEventId: string | null = null;

    const waitWhilePausedOrOffline = async () => {
      while (
        !disposed &&
        ((typeof document !== "undefined" && document.hidden) ||
          (typeof navigator !== "undefined" && navigator.onLine === false))
      ) {
        publishStatus(
          typeof navigator !== "undefined" && navigator.onLine === false
            ? "offline"
            : "reconnecting",
        );
        await sleep(60_000);
      }
    };

    const transport = createTransport();

    const runConnectionLoop = async () => {
      let attempt = 0;
      while (!disposed) {
        await waitWhilePausedOrOffline();
        if (disposed) break;

        activeAbort = new AbortController();
        try {
          publishStatus(attempt === 0 ? "connecting" : "reconnecting");
          await transport.connect({
            lastEventId,
            signal: activeAbort.signal,
            onOpen: () => {
              publishStatus("live");
              attempt = 0;
            },
            onEvent: (data, id) => {
              if (id) lastEventId = id;
              let json: unknown;
              try {
                json = JSON.parse(data);
              } catch {
                return;
              }
              const event = parseEvent(json);
              if (event) dispatch(event);
            },
          });
        } catch (error) {
          if (disposed) break;

          if (isUnauthorized(error)) {
            telemetry.event("transport.unauthorized");
            publishStatus("offline");
            routerRef.current.replace("/signin?reason=session-expired");
            return;
          }

          if ((error as Error | undefined)?.name !== "AbortError") {
            telemetry.captureException(error, { scope: "realtime-stream" });
          }
        }

        if (disposed) break;
        attempt += 1;
        publishStatus("reconnecting");
        await sleep(backoffDelay(attempt));
      }
    };

    const onVisibility = () => {
      if (!document.hidden) wakeAll();
    };
    const onOnline = () => wakeAll();
    const onOffline = () => {
      publishStatus("offline");
      activeAbort?.abort();
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);
    }

    const lockAbort = new AbortController();
    const locks = (
      typeof navigator !== "undefined" ? navigator.locks : undefined
    ) as LockManager | undefined;

    if (locks?.request) {
      locks
        .request(LEADER_LOCK, { signal: lockAbort.signal }, async () => {
          if (disposed) return;
          await runConnectionLoop();
        })
        .catch(() => {
        });
    } else {
      runConnectionLoop();
    }

    return () => {
      disposed = true;
      activeAbort?.abort();
      lockAbort.abort();
      wakeAll();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      }
      broadcast?.close();
    };
  }, [queryClient]);

  const value = useMemo<RealtimeContextValue>(
    () => ({ status, subscribe }),
    [status, subscribe],
  );

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
}
