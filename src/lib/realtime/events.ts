import { z } from "zod";

export const TRANSACTION_STAGES = [
  "listing",
  "mls",
  "offers",
  "disclosures",
  "repairs",
  "escrow",
  "closing",
  "compliance",
] as const;
export type TransactionStage = (typeof TRANSACTION_STAGES)[number];

export const REALTIME_EVENT_TYPES = [
  "document.processed",
  "document.reclassified",
  "offer.created",
  "offer.countered",
  "offer.status_changed",
  "disclosure.updated",
  "repair.changed",
  "escrow.updated",
  "stage.changed",
  "deadline.changed",
  "reminder.due",
  "compliance.flagged",
  "notification.created",
] as const;

export const RealtimeEventSchema = z.object({

  id: z.string().min(1),
  type: z.enum(REALTIME_EVENT_TYPES),
  entityType: z.string().min(1),
  entityId: z.string().min(1),

  listingId: z.string().optional(),

  occurredAt: z.string(),
  payload: z.record(z.string(), z.unknown()).default({}),
});

export type RealtimeEvent = z.infer<typeof RealtimeEventSchema>;
export type RealtimeEventType = RealtimeEvent["type"];

export function parseEvent(data: unknown): RealtimeEvent | null {
  const result = RealtimeEventSchema.safeParse(data);
  return result.success ? result.data : null;
}
