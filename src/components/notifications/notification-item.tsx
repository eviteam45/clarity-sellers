"use client";

import Link from "next/link";
import type { AppNotification } from "@/lib/data/notification-types";
import { timeAgo } from "@/lib/format/time";

export function NotificationItem({
  notification,
  onActivate,
}: {
  notification: AppNotification;
  onActivate?: (notification: AppNotification) => void;
}) {
  const unread = notification.readAt === null;

  return (
    <Link
      href={notification.deepLink}
      onClick={() => onActivate?.(notification)}
      className="flex gap-3 rounded-md px-3 py-2 hover:bg-muted"
    >
      <span
        aria-hidden
        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
          unread ? "bg-accent" : "bg-transparent"
        }`}
      />
      <span className="flex flex-col">
        <span className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">
            {notification.category}
          </span>
          <span className="text-xs text-muted-foreground" suppressHydrationWarning>
            {timeAgo(notification.createdAt)}
          </span>
        </span>
        <span className={`text-sm ${unread ? "font-semibold" : "font-medium"}`}>
          {notification.title}
        </span>
        {notification.body ? (
          <span className="text-sm text-muted-foreground">{notification.body}</span>
        ) : null}
      </span>
    </Link>
  );
}
