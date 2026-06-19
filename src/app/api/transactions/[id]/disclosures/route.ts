import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getDisclosures } from "@/lib/data/disclosures";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/transactions/[id]/disclosures">,
): Promise<Response> {
  const { id } = await ctx.params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json(await getDisclosures(id));
}
