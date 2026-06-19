import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getOffers } from "@/lib/data/offers";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/transactions/[id]/offers">,
): Promise<Response> {
  const { id } = await ctx.params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json(await getOffers(id));
}
