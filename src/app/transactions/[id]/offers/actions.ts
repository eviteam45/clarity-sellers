"use server";

import { auth } from "@/lib/auth";
import { emitOfferCountered, emitOfferCreated } from "@/lib/realtime/producers";

async function requireListing(listingId: string) {
  const session = await auth();
  if (!session || !session.transactionIds.includes(listingId)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function counterOfferAction(
  listingId: string,
  offerId: string,
): Promise<void> {
  const session = await requireListing(listingId);
  await emitOfferCountered({ userId: session.userId, listingId, offerId });
}

const BUYERS = ["Rivera Group", "Okafor Family", "Sato Holdings", "Brennan Trust"];

export async function simulateOfferAction(listingId: string): Promise<void> {
  const session = await requireListing(listingId);
  const buyer = BUYERS[Math.floor(Math.random() * BUYERS.length)];
  const amount = 780_000 + Math.floor(Math.random() * 60) * 1_000;
  await emitOfferCreated({ userId: session.userId, listingId, buyer, amount });
}
