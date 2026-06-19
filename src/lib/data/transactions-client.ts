import type { Disclosure, Offer, RepairItem } from "./transaction-types";
import type { Stage } from "./stages";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

export const fetchOffers = (listingId: string) =>
  getJson<Offer[]>(`/api/transactions/${listingId}/offers`);

export const fetchDisclosures = (listingId: string) =>
  getJson<Disclosure[]>(`/api/transactions/${listingId}/disclosures`);

export const fetchRepairs = (listingId: string) =>
  getJson<RepairItem[]>(`/api/transactions/${listingId}/repairs`);

export const fetchStages = (listingId: string) =>
  getJson<Stage[]>(`/api/transactions/${listingId}/stages`);
