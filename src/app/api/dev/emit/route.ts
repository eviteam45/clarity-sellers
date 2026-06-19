import type { NextRequest } from "next/server";
import {
  emitDocumentProcessed,
  emitOfferCreated,
  emitStageChanged,
} from "@/lib/realtime/producers";

export async function POST(request: NextRequest): Promise<Response> {
  const enabled =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_EMIT === "1";
  if (!enabled) {
    return new Response("Not found", { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") ?? "document";
  const userId = searchParams.get("userId") ?? "demo-user";
  const listingId = searchParams.get("listingId") ?? "demo-txn";

  if (kind === "stage") {
    await emitStageChanged({
      userId,
      listingId,
      stageKey: searchParams.get("stageKey") ?? "offers",
    });
    return Response.json({ ok: true, kind, listingId });
  }

  if (kind === "offer") {
    await emitOfferCreated({
      userId,
      listingId,
      buyer: searchParams.get("buyer") ?? "Demo Buyer",
      amount: Number(searchParams.get("amount") ?? "805000"),
    });
    return Response.json({ ok: true, kind, listingId });
  }

  const documentId = searchParams.get("documentId") ?? `${listingId}-disc`;
  await emitDocumentProcessed({
    userId,
    listingId,
    documentId,
    name: searchParams.get("name") ?? "Seller Disclosure (TDS)",
  });
  return Response.json({ ok: true, kind, listingId, documentId });
}
