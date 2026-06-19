import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { listNotifications } from "@/lib/data/notifications";

export async function GET(request: NextRequest): Promise<Response> {
  const session = await auth();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const cursor = new URL(request.url).searchParams.get("cursor");
  return Response.json(await listNotifications(session.userId, cursor));
}
