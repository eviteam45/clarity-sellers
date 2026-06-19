import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getRepairs } from "@/lib/data/repairs";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/transactions/[id]/repairs">,
): Promise<Response> {
  const { id } = await ctx.params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json(await getRepairs(id));
}
