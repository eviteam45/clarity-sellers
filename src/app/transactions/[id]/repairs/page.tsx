import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getRepairs } from "@/lib/data/repairs";
import { queryKeys } from "@/lib/query/keys";
import { RepairsList } from "./repairs-list";

export default async function RepairsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) redirect("/signin");

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.repairs(id),
    queryFn: () => getRepairs(id),
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Repairs &amp; Inspections</h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <RepairsList listingId={id} />
      </HydrationBoundary>
    </main>
  );
}
