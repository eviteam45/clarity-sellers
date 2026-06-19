"use server";

import { auth } from "@/lib/auth";
import {
  markAllRead,
  markRead,
  setPreference,
} from "@/lib/data/notifications";
import type {
  NotificationCategory,
  NotificationPreferences,
} from "@/lib/data/notification-types";

export async function markReadAction(ids: string[]): Promise<void> {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  await markRead(session.userId, ids);
}

export async function markAllReadAction(): Promise<void> {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  await markAllRead(session.userId);
}

export async function setPreferenceAction(
  category: NotificationCategory,
  enabled: boolean,
): Promise<NotificationPreferences> {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
  return setPreference(session.userId, category, enabled);
}
