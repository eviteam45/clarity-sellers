import { queryKeys } from "@/lib/query/keys";
import type { RealtimeEvent } from "./events";

export function affectedQueryKeys(
  event: RealtimeEvent,
): readonly (readonly unknown[])[] {
  const listing = event.listingId;

  switch (event.type) {
    case "document.processed":
    case "document.reclassified":
      return listing ? [queryKeys.documents(listing)] : [];

    case "offer.created":
    case "offer.countered":
    case "offer.status_changed":
      return listing ? [queryKeys.offers(listing)] : [];

    case "disclosure.updated":
      return listing ? [queryKeys.disclosures(listing)] : [];

    case "repair.changed":
      return listing ? [queryKeys.repairs(listing)] : [];

    case "stage.changed":
    case "deadline.changed":
      return listing ? [queryKeys.stages(listing)] : [];

    case "notification.created":
      return [
        queryKeys.notifications.list(),
        queryKeys.notifications.recent(),
        queryKeys.notifications.unreadCount(),
      ];

    default:
      return [];
  }
}
