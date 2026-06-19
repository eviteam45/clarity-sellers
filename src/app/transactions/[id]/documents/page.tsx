import { redirect } from "next/navigation";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/lib/auth";
import { getDocuments } from "@/lib/data/documents";
import { queryKeys } from "@/lib/query/keys";
import { DocumentsTable } from "./documents-table";
import { UploadDropzone } from "@/components/transactions/upload-dropzone";

export default async function DocumentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session) redirect("/signin");
  if (!session.transactionIds.includes(id)) redirect("/signin");

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.documents(id),
    queryFn: () => getDocuments(id),
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Documents</h1>
      <p className="mt-1 text-sm text-muted-foreground">Transaction {id}</p>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DocumentsTable listingId={id} />
      </HydrationBoundary>
      <UploadDropzone listingId={id} />
    </main>
  );
}
