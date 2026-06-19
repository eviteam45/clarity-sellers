"use client";

import { useRealtimeContext } from "@/components/realtime/realtime-provider";
import type { ConnectionStatus } from "@/lib/realtime/connection";

export function useConnectionState(): ConnectionStatus {
  return useRealtimeContext().status;
}
