import "server-only";
import { globalStore } from "./global-store";
import type { Offer, OfferStatus } from "./transaction-types";

const store = globalStore("offers", () => new Map<string, Offer[]>());

function seedFor(listingId: string): Offer[] {
  const now = Date.now();
  return [
    {
      offerId: `${listingId}-offer-1`,
      buyer: "Nguyen Family",
      amount: 815_000,
      status: "new",
      risk: "low",
      createdAt: new Date(now - 1000 * 60 * 12).toISOString(),
    },
    {
      offerId: `${listingId}-offer-2`,
      buyer: "Patel Trust",
      amount: 792_000,
      status: "countered",
      risk: "medium",
      createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
    },
  ];
}

function ensure(listingId: string): Offer[] {
  let list = store.get(listingId);
  if (!list) {
    list = seedFor(listingId);
    store.set(listingId, list);
  }
  return list;
}

export async function getOffers(listingId: string): Promise<Offer[]> {
  return ensure(listingId).map((o) => ({ ...o }));
}

export async function addOffer(listingId: string, offer: Offer): Promise<Offer> {
  ensure(listingId).unshift(offer);
  return { ...offer };
}

export async function setOfferStatus(
  listingId: string,
  offerId: string,
  status: OfferStatus,
): Promise<Offer | null> {
  const offer = ensure(listingId).find((o) => o.offerId === offerId);
  if (!offer) return null;
  offer.status = status;
  return { ...offer };
}
