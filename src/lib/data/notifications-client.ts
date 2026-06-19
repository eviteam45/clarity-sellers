import type {
  NotificationPreferences,
  NotificationsPage,
} from "./notification-types";

export async function fetchNotificationsPage(
  cursor: string | null,
): Promise<NotificationsPage> {
  const url = new URL("/api/notifications", window.location.origin);
  if (cursor) url.searchParams.set("cursor", cursor);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`notifications ${res.status}`);
  return res.json();
}

export async function fetchUnreadCount(): Promise<number> {
  const res = await fetch("/api/notifications/unread-count", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`unread-count ${res.status}`);
  const data = (await res.json()) as { count: number };
  return data.count;
}

export async function fetchPreferences(): Promise<NotificationPreferences> {
  const res = await fetch("/api/notifications/preferences", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`preferences ${res.status}`);
  return res.json();
}
