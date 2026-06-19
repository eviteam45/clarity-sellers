import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getDisclosures } from "@/lib/data/disclosures";
import { queryKeys } from "@/lib/query/keys";
import { DisclosuresTable } from "./disclosures-table";

export default async function DisclosuresPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) redirect("/signin");

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.disclosures(id),
    queryFn: () => getDisclosures(id),
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Disclosures</h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DisclosuresTable listingId={id} />
      </HydrationBoundary>
    </main>
  );
}
