import "server-only";
import { globalStore } from "./global-store";
import type { RepairItem } from "./transaction-types";

const store = globalStore("repairs", () => new Map<string, RepairItem[]>());

function seedFor(listingId: string): RepairItem[] {
  const now = Date.now();
  return [
    {
      repairId: `${listingId}-roof`,
      title: "Roof flashing repair",
      status: "requested",
      updatedAt: new Date(now - 1000 * 60 * 40).toISOString(),
    },
    {
      repairId: `${listingId}-gfci`,
      title: "GFCI outlets in kitchen",
      status: "responded",
      note: "Seller agrees to repair before close.",
      updatedAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
    },
  ];
}

function ensure(listingId: string): RepairItem[] {
  let list = store.get(listingId);
  if (!list) {
    list = seedFor(listingId);
    store.set(listingId, list);
  }
  return list;
}

export async function getRepairs(listingId: string): Promise<RepairItem[]> {
  return ensure(listingId).map((r) => ({ ...r }));
}

export async function respondRepair(
  listingId: string,
  repairId: string,
  note = "Seller agrees to complete this repair.",
): Promise<RepairItem | null> {
  const repair = ensure(listingId).find((r) => r.repairId === repairId);
  if (!repair) return null;
  repair.status = "responded";
  repair.note = note;
  repair.updatedAt = new Date().toISOString();
  return { ...repair };
}
