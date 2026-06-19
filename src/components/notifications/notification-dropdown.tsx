"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { fetchNotificationsPage } from "@/lib/data/notifications-client";
import { NotificationItem } from "./notification-item";
import { useMarkRead } from "./use-mark-read";

export function NotificationDropdown({ onClose }: { onClose?: () => void }) {
  const { data } = useQuery({
    queryKey: queryKeys.notifications.recent(),
    queryFn: () => fetchNotificationsPage(null),
  });
  const { markOne, markAll } = useMarkRead();

  const items = data?.items ?? [];

  return (
    <div>
      <div className="flex items-center justify-between px-2 py-1">
        <span className="text-sm font-semibold">Notifications</span>
        <button
          type="button"
          onClick={() => markAll.mutate()}
          className="text-xs text-accent hover:underline"
        >
          Mark all read
        </button>
      </div>
      <div className="max-h-80 overflow-auto">
        {items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            You’re all caught up.
          </p>
        ) : (
          items.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onActivate={(n) => {
                markOne.mutate(n.id);
                onClose?.();
              }}
            />
          ))
        )}
      </div>
      <Link
        href="/notifications"
        onClick={onClose}
        className="block border-t border-border px-3 py-2 text-center text-sm text-accent hover:underline"
      >
        View all
      </Link>
    </div>
  );
}
