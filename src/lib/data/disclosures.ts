import "server-only";
import { globalStore } from "./global-store";
import type { Disclosure } from "./transaction-types";

const store = globalStore("disclosures", () => new Map<string, Disclosure[]>());

function seedFor(listingId: string): Disclosure[] {
  const now = Date.now();
  return [
    {
      disclosureId: `${listingId}-tds`,
      name: "Transfer Disclosure Statement (TDS)",
      status: "pending",
      updatedAt: new Date(now - 1000 * 60 * 60).toISOString(),
    },
    {
      disclosureId: `${listingId}-spq`,
      name: "Seller Property Questionnaire (SPQ)",
      status: "signed",
      updatedAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    },
  ];
}

function ensure(listingId: string): Disclosure[] {
  let list = store.get(listingId);
  if (!list) {
    list = seedFor(listingId);
    store.set(listingId, list);
  }
  return list;
}

export async function getDisclosures(listingId: string): Promise<Disclosure[]> {
  return ensure(listingId).map((d) => ({ ...d }));
}

export async function signDisclosure(
  listingId: string,
  disclosureId: string,
): Promise<Disclosure | null> {
  const disclosure = ensure(listingId).find(
    (d) => d.disclosureId === disclosureId,
  );
  if (!disclosure) return null;
  disclosure.status = "signed";
  disclosure.updatedAt = new Date().toISOString();
  return { ...disclosure };
}
