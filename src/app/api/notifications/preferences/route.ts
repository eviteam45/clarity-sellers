import { auth } from "@/lib/auth";
import { getPreferences } from "@/lib/data/notifications";

export async function GET(): Promise<Response> {
  const session = await auth();
  if (!session) return new Response("Unauthorized", { status: 401 });

  return Response.json(await getPreferences(session.userId));
}
