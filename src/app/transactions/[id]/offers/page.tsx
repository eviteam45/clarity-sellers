import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getOffers } from "@/lib/data/offers";
import { queryKeys } from "@/lib/query/keys";
import { OffersTable } from "./offers-table";

export default async function OffersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) redirect("/signin");

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.offers(id),
    queryFn: () => getOffers(id),
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Offers</h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <OffersTable listingId={id} />
      </HydrationBoundary>
    </main>
  );
}
