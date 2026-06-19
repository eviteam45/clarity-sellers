export const NOTIFICATION_CATEGORIES = [
  "document",
  "offer",
  "disclosure",
  "repair",
  "escrow",
  "verification",
  "compliance",
  "reminder",
  "system",
] as const;

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export interface AppNotification {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body?: string;
  entityType: string;
  entityId: string;
  deepLink: string;
  readAt: string | null;
  createdAt: string;
}

export type NotificationPreferences = Record<NotificationCategory, boolean>;

export interface NotificationsPage {
  items: AppNotification[];
  nextCursor: string | null;
}

export const TOAST_CATEGORIES: ReadonlySet<NotificationCategory> = new Set([
  "document",
  "offer",
  "disclosure",
  "repair",
  "escrow",
  "verification",
  "compliance",
  "reminder",
]);
