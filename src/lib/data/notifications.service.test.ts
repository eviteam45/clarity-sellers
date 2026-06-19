import { describe, it, expect } from "vitest";
import {
  createNotification,
  markAllRead,
  markRead,
  unreadCount,
} from "./notifications";

describe("notification service: mark-read", () => {
  it("markRead clears one and markAllRead clears the rest", async () => {
    const userId = `svc-${Date.now()}`;
    const start = await unreadCount(userId);

    const a = await createNotification(userId, {
      category: "offer",
      title: "a",
      entityType: "offer",
      entityId: "1",
      deepLink: "/",
    });
    await createNotification(userId, {
      category: "offer",
      title: "b",
      entityType: "offer",
      entityId: "2",
      deepLink: "/",
    });

    expect(await unreadCount(userId)).toBe(start + 2);

    await markRead(userId, [a.id]);
    expect(await unreadCount(userId)).toBe(start + 1);

    await markAllRead(userId);
    expect(await unreadCount(userId)).toBe(0);
  });
});
