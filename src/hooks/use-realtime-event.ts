"use client";

import { useEffect, useRef } from "react";
import { useRealtimeContext } from "@/components/realtime/realtime-provider";
import type { RealtimeEvent, RealtimeEventType } from "@/lib/realtime/events";

export function useRealtimeEvent(
  handler: (event: RealtimeEvent) => void,
  types?: readonly RealtimeEventType[],
): void {
  const { subscribe } = useRealtimeContext();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return subscribe((event) => {
      if (types && !types.includes(event.type)) return;
      handlerRef.current(event);
    });

  }, [subscribe]);
}
