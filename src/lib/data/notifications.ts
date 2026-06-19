import "server-only";
import {
  NOTIFICATION_CATEGORIES,
  type AppNotification,
  type NotificationCategory,
  type NotificationPreferences,
  type NotificationsPage,
} from "./notification-types";
import { readJson, writeJson } from "./persist";
import { globalStore } from "./global-store";

const PREFS_FILE = "notification-preferences";
let prefsLoaded = false;

const byUser = globalStore(
  "notifications",
  () => new Map<string, AppNotification[]>(),
);
const prefsByUser = globalStore(
  "notificationPrefs",
  () => new Map<string, NotificationPreferences>(),
);

let sequence = 0;
function nextId(): string {
  sequence += 1;
  return `ntf_${Date.now()}_${sequence}`;
}

function defaultPreferences(): NotificationPreferences {
  return Object.fromEntries(
    NOTIFICATION_CATEGORIES.map((category) => [category, true]),
  ) as NotificationPreferences;
}

function loadPrefs(): void {
  if (prefsLoaded) return;
  prefsLoaded = true;
  const data = readJson<Record<string, NotificationPreferences>>(PREFS_FILE, {});
  for (const [userId, prefs] of Object.entries(data)) {
    prefsByUser.set(userId, prefs);
  }
}

function savePrefs(): void {
  writeJson(PREFS_FILE, Object.fromEntries(prefsByUser));
}

export async function getPreferences(
  userId: string,
): Promise<NotificationPreferences> {
  loadPrefs();
  let prefs = prefsByUser.get(userId);
  if (!prefs) {
    prefs = defaultPreferences();
    prefsByUser.set(userId, prefs);
    savePrefs();
  }
  return { ...prefs };
}

export async function setPreference(
  userId: string,
  category: NotificationCategory,
  enabled: boolean,
): Promise<NotificationPreferences> {
  const prefs = await getPreferences(userId);
  prefs[category] = enabled;
  prefsByUser.set(userId, prefs);
  savePrefs();
  return { ...prefs };
}

function seedFor(userId: string): AppNotification[] {
  const now = Date.now();
  const seed: AppNotification[] = [
    {
      id: nextId(),
      userId,
      category: "offer",
      title: "New offer received",
      body: "Offer of $815,000 from theNguyen family.",
      entityType: "offer",
      entityId: "demo-txn-offer-1",
      deepLink: "/transactions/demo-txn/offers",
      readAt: null,
      createdAt: new Date(now - 1000 * 60 * 12).toISOString(),
    },
    {
      id: nextId(),
      userId,
      category: "reminder",
      title: "Disclosure deadline in 2 days",
      body: "Seller Disclosure (TDS) is due Friday.",
      entityType: "deadline",
      entityId: "demo-txn-tds-deadline",
      deepLink: "/transactions/demo-txn/documents",
      readAt: null,
      createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    },
  ];
  return seed;
}

function ensure(userId: string): AppNotification[] {
  let list = byUser.get(userId);
  if (!list) {
    list = seedFor(userId);
    byUser.set(userId, list);
  }
  return list;
}

export interface CreateNotificationInput {
  category: NotificationCategory;
  title: string;
  body?: string;
  entityType: string;
  entityId: string;
  deepLink: string;
}

export async function createNotification(
  userId: string,
  input: CreateNotificationInput,
): Promise<AppNotification> {
  const notification: AppNotification = {
    id: nextId(),
    userId,
    readAt: null,
    createdAt: new Date().toISOString(),
    ...input,
  };
  ensure(userId).unshift(notification);
  return notification;
}

async function visible(userId: string): Promise<AppNotification[]> {
  const prefs = await getPreferences(userId);
  return ensure(userId).filter((n) => prefs[n.category]);
}

export async function listNotifications(
  userId: string,
  cursor: string | null,
  limit = 10,
): Promise<NotificationsPage> {
  const all = await visible(userId);
  const offset = cursor ? Number(cursor) : 0;
  const items = all.slice(offset, offset + limit);
  const nextOffset = offset + items.length;
  return {
    items,
    nextCursor: nextOffset < all.length ? String(nextOffset) : null,
  };
}

export async function unreadCount(userId: string): Promise<number> {
  return (await visible(userId)).filter((n) => n.readAt === null).length;
}

export async function markRead(userId: string, ids: string[]): Promise<void> {
  const at = new Date().toISOString();
  const set = new Set(ids);
  for (const n of ensure(userId)) {
    if (set.has(n.id) && n.readAt === null) n.readAt = at;
  }
}

export async function markAllRead(userId: string): Promise<void> {
  const at = new Date().toISOString();
  for (const n of ensure(userId)) if (n.readAt === null) n.readAt = at;
}
