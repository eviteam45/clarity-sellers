"use server";

import { auth } from "@/lib/auth";
import { emitDocumentProcessed } from "@/lib/realtime/producers";

export async function simulateProcessed(
  listingId: string,
  documentId: string,
  name: string,
): Promise<void> {
  const session = await auth();
  if (!session || !session.transactionIds.includes(listingId)) {
    throw new Error("Unauthorized");
  }

  await emitDocumentProcessed({
    userId: session.userId,
    listingId,
    documentId,
    name,
  });
}
