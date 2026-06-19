import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { broker, channelFor, type Unsubscribe } from "@/lib/realtime/broker";
import type { RealtimeEvent } from "@/lib/realtime/events";

const HEARTBEAT_MS = 15_000;

export async function GET(request: NextRequest): Promise<Response> {
  const session = await auth();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const lastEventId = request.headers.get("last-event-id");
  const upstreamUrl = process.env.REALTIME_UPSTREAM_URL;

  const body = upstreamUrl
    ? await proxyUpstream(upstreamUrl, session.userId, session.transactionIds, lastEventId, request.signal)
    : localStream(session.transactionIds.map(channelFor), lastEventId, request.signal);

  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",

      "X-Accel-Buffering": "no",
    },
  });
}

async function proxyUpstream(
  upstreamUrl: string,
  userId: string,
  transactionIds: string[],
  lastEventId: string | null,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const headers: Record<string, string> = {
    Accept: "text/event-stream",
    Authorization: `Bearer ${process.env.REALTIME_SERVICE_TOKEN ?? ""}`,

    "X-User-Id": userId,
    "X-Channels": transactionIds.join(","),
  };
  if (lastEventId) headers["Last-Event-ID"] = lastEventId;

  const upstream = await fetch(upstreamUrl, { headers, signal });
  if (!upstream.ok || !upstream.body) {
    throw new Error(`Upstream realtime endpoint responded ${upstream.status}`);
  }
  return upstream.body;
}

function localStream(
  channels: string[],
  lastEventId: string | null,
  signal: AbortSignal,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let unsubscribe: Unsubscribe | undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  return new ReadableStream<Uint8Array>({
    start(controller) {
      const safeEnqueue = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
        }
      };

      safeEnqueue(": connected\n\n");

      const send = (event: RealtimeEvent) =>
        safeEnqueue(`id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`);

      broker.replay(channels, lastEventId, send);
      unsubscribe = broker.subscribe(channels, send);
      heartbeat = setInterval(() => safeEnqueue(": ping\n\n"), HEARTBEAT_MS);

      signal.addEventListener("abort", () => {
        if (heartbeat) clearInterval(heartbeat);
        unsubscribe?.();
        try {
          controller.close();
        } catch {
        }
      });
    },
    cancel() {
      if (heartbeat) clearInterval(heartbeat);
      unsubscribe?.();
    },
  });
}
