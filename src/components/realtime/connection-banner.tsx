"use client";

import { useConnectionState } from "@/hooks/use-connection-state";
import { flags } from "@/lib/config/flags";

const LABELS: Record<string, string> = {
  connecting: "Connecting…",
  reconnecting: "Reconnecting…",
  offline: "Offline — changes may be delayed",
};

export function ConnectionBanner() {
  const status = useConnectionState();
  if (!flags.realtimeEnabled || status === "live") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-amber-500/90 px-4 py-1 text-center text-sm text-black"
    >
      {LABELS[status]}
    </div>
  );
}
