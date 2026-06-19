import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import type { DocumentRecord } from "@/lib/data/documents";
import type { Offer } from "@/lib/data/transaction-types";
import { affectedQueryKeys } from "./invalidation-map";
import type { RealtimeEvent } from "./events";

export function applyEventToCache(
  queryClient: QueryClient,
  event: RealtimeEvent,
): void {
  optimisticPatch(queryClient, event);

  for (const key of affectedQueryKeys(event)) {
    queryClient.invalidateQueries({ queryKey: key });
  }
}

function optimisticPatch(queryClient: QueryClient, event: RealtimeEvent): void {
  switch (event.type) {
    case "document.processed":
    case "document.reclassified": {
      if (!event.listingId) return;
      const status =
        (event.payload.status as DocumentRecord["status"]) ?? "processed";
      const summary = event.payload.summary as string | undefined;

      queryClient.setQueryData<DocumentRecord[]>(
        queryKeys.documents(event.listingId),
        (current) =>
          current?.map((doc) =>
            doc.documentId === event.entityId
              ? { ...doc, status, summary: summary ?? doc.summary }
              : doc,
          ),
      );
      return;
    }

    case "offer.created": {
      if (!event.listingId) return;
      const offer = event.payload.offer as Offer | undefined;
      if (!offer) return;
      queryClient.setQueryData<Offer[]>(
        queryKeys.offers(event.listingId),
        (current) => {
          if (!current) return current;
          if (current.some((o) => o.offerId === offer.offerId)) return current;
          return [offer, ...current];
        },
      );
      return;
    }

    default:
      return;
  }
}
