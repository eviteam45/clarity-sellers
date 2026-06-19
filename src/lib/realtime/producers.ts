import "server-only";
import { markProcessed } from "@/lib/data/documents";
import { addOffer, setOfferStatus } from "@/lib/data/offers";
import { signDisclosure } from "@/lib/data/disclosures";
import { respondRepair } from "@/lib/data/repairs";
import { advanceStage } from "@/lib/data/stages";
import {
  createNotification,
  type CreateNotificationInput,
} from "@/lib/data/notifications";
import type { Offer } from "@/lib/data/transaction-types";
import { broker } from "./broker";
import type { RealtimeEvent } from "./events";

async function notify(
  userId: string,
  listingId: string,
  input: CreateNotificationInput,
): Promise<void> {
  const notification = await createNotification(userId, input);
  await broker.publish({
    id: notification.id,
    type: "notification.created",
    entityType: "notification",
    entityId: notification.id,
    listingId,
    occurredAt: notification.createdAt,
    payload: {
      category: notification.category,
      title: notification.title,
      body: notification.body,
    },
  });
}

export async function emitDocumentProcessed(opts: {
  userId: string;
  listingId: string;
  documentId: string;
  name: string;
}): Promise<void> {
  const { userId, listingId, documentId, name } = opts;
  const updated = await markProcessed(listingId, documentId);

  await broker.publish({
    id: `${Date.now()}-${documentId}`,
    type: "document.processed",
    entityType: "document",
    entityId: documentId,
    listingId,
    occurredAt: new Date().toISOString(),
    payload: {
      name,
      status: "processed",
      summary: updated?.summary ?? "AI processing complete",
    },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "document",
    title: "Document processed",
    body: `${name} finished processing.`,
    entityType: "document",
    entityId: documentId,
    deepLink: `/transactions/${listingId}/documents`,
  });
}

export async function emitOfferCreated(opts: {
  userId: string;
  listingId: string;
  buyer: string;
  amount: number;
}): Promise<void> {
  const { userId, listingId, buyer, amount } = opts;
  const offer: Offer = {
    offerId: `${listingId}-offer-${Date.now()}`,
    buyer,
    amount,
    status: "new",
    risk: amount >= 800_000 ? "low" : "medium",
    createdAt: new Date().toISOString(),
  };
  await addOffer(listingId, offer);

  await broker.publish({
    id: `${Date.now()}-${offer.offerId}`,
    type: "offer.created",
    entityType: "offer",
    entityId: offer.offerId,
    listingId,
    occurredAt: offer.createdAt,
    payload: { offer },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "offer",
    title: "New offer received",
    body: `${buyer} offered $${amount.toLocaleString()}.`,
    entityType: "offer",
    entityId: offer.offerId,
    deepLink: `/transactions/${listingId}/offers`,
  });
}

export async function emitOfferCountered(opts: {
  userId: string;
  listingId: string;
  offerId: string;
}): Promise<void> {
  const { userId, listingId, offerId } = opts;
  const offer = await setOfferStatus(listingId, offerId, "countered");

  await broker.publish({
    id: `${Date.now()}-${offerId}`,
    type: "offer.countered",
    entityType: "offer",
    entityId: offerId,
    listingId,
    occurredAt: new Date().toISOString(),
    payload: { status: offer?.status ?? "countered" },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "offer",
    title: "Counter-offer sent",
    body: offer ? `Countered ${offer.buyer}'s offer.` : "Counter-offer sent.",
    entityType: "offer",
    entityId: offerId,
    deepLink: `/transactions/${listingId}/offers`,
  });
}

export async function emitDisclosureSigned(opts: {
  userId: string;
  listingId: string;
  disclosureId: string;
}): Promise<void> {
  const { userId, listingId, disclosureId } = opts;
  const disclosure = await signDisclosure(listingId, disclosureId);

  await broker.publish({
    id: `${Date.now()}-${disclosureId}`,
    type: "disclosure.updated",
    entityType: "disclosure",
    entityId: disclosureId,
    listingId,
    occurredAt: new Date().toISOString(),
    payload: { status: disclosure?.status ?? "signed" },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "disclosure",
    title: "Disclosure signed",
    body: disclosure ? `${disclosure.name} was signed.` : "Disclosure signed.",
    entityType: "disclosure",
    entityId: disclosureId,
    deepLink: `/transactions/${listingId}/disclosures`,
  });
}

export async function emitStageChanged(opts: {
  userId: string;
  listingId: string;
  stageKey: string;
}): Promise<void> {
  const { userId, listingId, stageKey } = opts;
  await advanceStage(listingId, stageKey);

  await broker.publish({
    id: `${Date.now()}-stage-${stageKey}`,
    type: "stage.changed",
    entityType: "stage",
    entityId: stageKey,
    listingId,
    occurredAt: new Date().toISOString(),
    payload: { stageKey },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "system",
    title: "Stage advanced",
    body: `${stageKey} marked complete.`,
    entityType: "stage",
    entityId: stageKey,
    deepLink: `/transactions/${listingId}`,
  });
}

export async function emitRepairResponded(opts: {
  userId: string;
  listingId: string;
  repairId: string;
}): Promise<void> {
  const { userId, listingId, repairId } = opts;
  const repair = await respondRepair(listingId, repairId);

  await broker.publish({
    id: `${Date.now()}-${repairId}`,
    type: "repair.changed",
    entityType: "repair",
    entityId: repairId,
    listingId,
    occurredAt: new Date().toISOString(),
    payload: { status: repair?.status ?? "responded" },
  } satisfies RealtimeEvent);

  await notify(userId, listingId, {
    category: "repair",
    title: "Repair response",
    body: repair ? `${repair.title}: ${repair.status}.` : "Repair updated.",
    entityType: "repair",
    entityId: repairId,
    deepLink: `/transactions/${listingId}/repairs`,
  });
}
