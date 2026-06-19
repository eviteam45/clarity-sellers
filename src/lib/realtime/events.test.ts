import { describe, it, expect } from "vitest";
import { parseEvent } from "./events";

describe("parseEvent", () => {
  it("accepts a valid envelope", () => {
    const event = parseEvent({
      id: "1",
      type: "offer.created",
      entityType: "offer",
      entityId: "o1",
      listingId: "L1",
      occurredAt: "2026-06-17T00:00:00Z",
      payload: { amount: 1 },
    });
    expect(event?.type).toBe("offer.created");
  });

  it("rejects unknown event types", () => {
    expect(
      parseEvent({
        id: "1",
        type: "nope",
        entityType: "x",
        entityId: "y",
        occurredAt: "t",
      }),
    ).toBeNull();
  });

  it("rejects envelopes missing required fields", () => {
    expect(parseEvent({ type: "offer.created" })).toBeNull();
  });

  it("defaults payload to an empty object", () => {
    const event = parseEvent({
      id: "1",
      type: "reminder.due",
      entityType: "deadline",
      entityId: "e",
      occurredAt: "t",
    });
    expect(event?.payload).toEqual({});
  });
});
