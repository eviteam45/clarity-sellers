import "server-only";
import { globalStore } from "./global-store";

export type StageStatus = "complete" | "current" | "upcoming" | "blocked";

export interface Stage {
  key: string;
  label: string;
  status: StageStatus;

  segment?: string;

  dueAt?: string;
}

const ORDER: Array<Omit<Stage, "status">> = [
  { key: "listing", label: "Listing / RLA", segment: "documents" },
  { key: "mls", label: "MLS" },
  { key: "offers", label: "Offers", segment: "offers", dueAt: "2026-06-20" },
  { key: "disclosures", label: "Disclosures", segment: "disclosures", dueAt: "2026-06-19" },
  { key: "repairs", label: "Repairs & Inspections", segment: "repairs" },
  { key: "escrow", label: "Escrow" },
  { key: "closing", label: "Verification & Closing", dueAt: "2026-07-10" },
  { key: "compliance", label: "Local Compliance" },
];

const DEFAULT_STATUS: Record<string, StageStatus> = {
  listing: "complete",
  mls: "complete",
  offers: "current",
  disclosures: "upcoming",
  repairs: "blocked",
  escrow: "upcoming",
  closing: "upcoming",
  compliance: "upcoming",
};

const store = globalStore(
  "stages",
  () => new Map<string, Record<string, StageStatus>>(),
);

function statusesFor(listingId: string): Record<string, StageStatus> {
  let s = store.get(listingId);
  if (!s) {
    s = { ...DEFAULT_STATUS };
    store.set(listingId, s);
  }
  return s;
}

export async function getStages(listingId: string): Promise<Stage[]> {
  const statuses = statusesFor(listingId);
  return ORDER.map((stage) => ({
    ...stage,
    status: statuses[stage.key] ?? "upcoming",
  }));
}

export async function advanceStage(
  listingId: string,
  key: string,
): Promise<void> {
  const statuses = statusesFor(listingId);
  statuses[key] = "complete";
  const index = ORDER.findIndex((s) => s.key === key);
  const next = ORDER[index + 1];
  if (next && statuses[next.key] !== "complete") {
    statuses[next.key] = "current";
  }
}
