import { describe, it, expect } from "vitest";
import { affectedQueryKeys } from "./invalidation-map";
import type { RealtimeEvent } from "./events";

function ev(partial: Partial<RealtimeEvent>): RealtimeEvent {
  return {
    id: "1",
    type: "document.processed",
    entityType: "document",
    entityId: "d1",
    listingId: "L1",
    occurredAt: "t",
    payload: {},
    ...partial,
  };
}

describe("affectedQueryKeys", () => {
  it("maps document events to the documents key", () => {
    expect(affectedQueryKeys(ev({ type: "document.processed" }))).toEqual([
      ["documents", "L1"],
    ]);
  });

  it("maps offer events to the offers key", () => {
    expect(affectedQueryKeys(ev({ type: "offer.created" }))).toEqual([
      ["offers", "L1"],
    ]);
  });

  it("maps notification.created to the notification keys", () => {
    expect(affectedQueryKeys(ev({ type: "notification.created" }))).toEqual([
      ["notifications", "list"],
      ["notifications", "recent"],
      ["notifications", "unread-count"],
    ]);
  });

  it("returns nothing for a listing-scoped event without a listingId", () => {
    expect(
      affectedQueryKeys(ev({ type: "offer.created", listingId: undefined })),
    ).toEqual([]);
  });
});
