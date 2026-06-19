import "server-only";
import { auth as nextAuth } from "@/auth";

export interface Session {
  userId: string;

  transactionIds: string[];
}

export async function auth(): Promise<Session | null> {
  if (process.env.AUTH_DEV_BYPASS === "1") {
    return { userId: "demo-user", transactionIds: await listTransactionIds("demo-user") };
  }

  const session = await nextAuth();
  if (!session?.user) return null;

  const user = session.user as { id?: string; email?: string | null };
  const userId = user.id ?? user.email ?? "user";
  return { userId, transactionIds: await listTransactionIds(userId) };
}

async function listTransactionIds(_userId: string): Promise<string[]> {
  return ["demo-txn"];
}
