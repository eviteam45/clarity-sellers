import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { getDocuments } from "@/lib/data/documents";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/transactions/[id]/documents">,
): Promise<Response> {
  const { id } = await ctx.params;

  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) {
    return new Response("Unauthorized", { status: 401 });
  }

  return Response.json(await getDocuments(id));
}
