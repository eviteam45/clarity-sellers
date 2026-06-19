"use server";

import { auth } from "@/lib/auth";
import { emitDisclosureSigned } from "@/lib/realtime/producers";

export async function signDisclosureAction(
  listingId: string,
  disclosureId: string,
): Promise<void> {
  const session = await auth();
  if (!session || !session.transactionIds.includes(listingId)) {
    throw new Error("Unauthorized");
  }
  await emitDisclosureSigned({ userId: session.userId, listingId, disclosureId });
}
