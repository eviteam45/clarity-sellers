"use server";

import { auth } from "@/lib/auth";
import { emitRepairResponded } from "@/lib/realtime/producers";

export async function respondRepairAction(
  listingId: string,
  repairId: string,
): Promise<void> {
  const session = await auth();
  if (!session || !session.transactionIds.includes(listingId)) {
    throw new Error("Unauthorized");
  }
  await emitRepairResponded({ userId: session.userId, listingId, repairId });
}
