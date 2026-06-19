import { auth } from "@/lib/auth";
import { unreadCount } from "@/lib/data/notifications";

export async function GET(): Promise<Response> {
  const session = await auth();
  if (!session) return new Response("Unauthorized", { status: 401 });

  return Response.json({ count: await unreadCount(session.userId) });
}
