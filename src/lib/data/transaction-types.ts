export type OfferStatus = "new" | "countered" | "accepted" | "rejected";
export type OfferRisk = "low" | "medium" | "high";

export interface Offer {
  offerId: string;
  buyer: string;
  amount: number;
  status: OfferStatus;
  risk: OfferRisk;
  createdAt: string;
}

export type DisclosureStatus = "pending" | "signed" | "complete";

export interface Disclosure {
  disclosureId: string;
  name: string;
  status: DisclosureStatus;
  updatedAt: string;
}

export type RepairStatus = "requested" | "responded" | "counter" | "resolved";

export interface RepairItem {
  repairId: string;
  title: string;
  status: RepairStatus;
  note?: string;
  updatedAt: string;
}
