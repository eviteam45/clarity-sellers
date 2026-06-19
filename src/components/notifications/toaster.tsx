"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRealtimeEvent } from "@/hooks/use-realtime-event";
import { useUIStore, type Toast } from "@/stores/ui-store";
import { queryKeys } from "@/lib/query/keys";
import {
  TOAST_CATEGORIES,
  type NotificationCategory,
  type NotificationPreferences,
} from "@/lib/data/notification-types";

const THROTTLE_WINDOW_MS = 2_000;
const THROTTLE_MAX = 3;

export function Toaster() {
  const queryClient = useQueryClient();
  const pushToast = useUIStore((s) => s.pushToast);
  const toasts = useUIStore((s) => s.toasts);
  const dismissToast = useUIStore((s) => s.dismissToast);
  const recent = useRef<number[]>([]);

  useRealtimeEvent(
    (event) => {
      const category =
        (event.payload.category as NotificationCategory) ?? "system";
      if (!TOAST_CATEGORIES.has(category)) return;

      const prefs = queryClient.getQueryData<NotificationPreferences>(
        queryKeys.notifications.preferences(),
      );
      if (prefs && prefs[category] === false) return;

      const now = Date.now();
      recent.current = recent.current.filter((t) => now - t < THROTTLE_WINDOW_MS);
      if (recent.current.length >= THROTTLE_MAX) return;
      recent.current.push(now);

      pushToast({
        id: event.id,
        title: (event.payload.title as string) ?? "Update",
        body: event.payload.body as string | undefined,
        category,
      });
    },
    ["notification.created"],
  );

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          onDismiss={() => dismissToast(toast.id)}
        />
      ))}
    </div>
  );
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: () => void;
}) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const [dragX, setDragX] = useState(0);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => dismissRef.current(), 5_000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"

      onPointerDown={(e) => {
        startX.current = e.clientX;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (startX.current !== null) setDragX(e.clientX - startX.current);
      }}
      onPointerUp={() => {
        if (Math.abs(dragX) > 80) dismissRef.current();
        else setDragX(0);
        startX.current = null;
      }}
      style={{
        transform: dragX ? `translateX(${dragX}px)` : undefined,
        opacity: dragX ? Math.max(0.3, 1 - Math.abs(dragX) / 200) : 1,
        touchAction: "pan-y",
      }}
      className="animate-enter pointer-events-auto touch-pan-y rounded-lg border border-border bg-card p-3 shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col">
          {toast.category ? (
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              {toast.category}
            </span>
          ) : null}
          <span className="text-sm font-medium">{toast.title}</span>
          {toast.body ? (
            <span className="text-sm text-muted-foreground">{toast.body}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-muted-foreground hover:text-foreground"
        >
          ×
        </button>
      </div>
    </div>
  );
}
