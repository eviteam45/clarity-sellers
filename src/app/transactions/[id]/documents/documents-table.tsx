"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { queryKeys } from "@/lib/query/keys";
import type { DocumentRecord } from "@/lib/data/documents";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { DocumentPreview } from "@/components/transactions/document-preview";
import { SimulateButton } from "./simulate-button";

async function fetchDocuments(listingId: string): Promise<DocumentRecord[]> {
  const res = await fetch(`/api/transactions/${listingId}/documents`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`documents ${res.status}`);
  return res.json();
}

export function DocumentsTable({ listingId }: { listingId: string }) {
  const { data: documents = [], isError, isPending } = useQuery({
    queryKey: queryKeys.documents(listingId),
    queryFn: () => fetchDocuments(listingId),
  });

  const columns = useMemo<ColumnDef<DocumentRecord>[]>(
    () => [
      { accessorKey: "name", header: "Document" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge tone={row.original.status === "processing" ? "warning" : "success"}>
            {row.original.status === "processing" ? "Processing…" : "Processed"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <DocumentPreview doc={row.original} />
            {row.original.status === "processing" ? (
              <SimulateButton
                txnId={listingId}
                documentId={row.original.documentId}
                name={row.original.name}
              />
            ) : null}
          </div>
        ),
      },
    ],
    [listingId],
  );

  return (
    <DataTable
      columns={columns}
      data={documents}
      isError={isError}
      isLoading={isPending}
      filterPlaceholder="Filter documents…"
      emptyMessage="No documents yet."
    />
  );
}
