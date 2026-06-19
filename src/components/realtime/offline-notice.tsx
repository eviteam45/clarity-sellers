"use client";

import { useConnectionState } from "@/hooks/use-connection-state";

export function OfflineNotice() {
  const status = useConnectionState();
  if (status === "live" || status === "connecting") return null;

  return (
    <p
      role="status"
      aria-live="polite"
      className="mt-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-foreground"
    >
      {status === "offline"
        ? "You’re offline — showing the last loaded data. It will reconcile on reconnect."
        : "Reconnecting — data may be briefly out of date."}
    </p>
  );
}
