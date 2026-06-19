"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { queryKeys } from "@/lib/query/keys";
import { fetchDisclosures } from "@/lib/data/transactions-client";
import type { Disclosure } from "@/lib/data/transaction-types";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { signDisclosureAction } from "./actions";

export function DisclosuresTable({ listingId }: { listingId: string }) {
  const queryClient = useQueryClient();
  const key = queryKeys.disclosures(listingId);

  const { data: disclosures = [], isError, isPending } = useQuery({
    queryKey: key,
    queryFn: () => fetchDisclosures(listingId),
  });

  const sign = useMutation({
    mutationFn: (disclosureId: string) =>
      signDisclosureAction(listingId, disclosureId),
    onMutate: async (disclosureId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Disclosure[]>(key);
      queryClient.setQueryData<Disclosure[]>(key, (current) =>
        current?.map((d) =>
          d.disclosureId === disclosureId ? { ...d, status: "signed" } : d,
        ),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const columns = useMemo<ColumnDef<Disclosure>[]>(
    () => [
      { accessorKey: "name", header: "Disclosure" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge tone={row.original.status === "pending" ? "warning" : "success"}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.status === "pending" ? (
            <div className="flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => sign.mutate(row.original.disclosureId)}
              >
                Mark signed
              </Button>
            </div>
          ) : null,
      },
    ],
    [sign],
  );

  return (
    <DataTable
      columns={columns}
      data={disclosures}
      isError={isError}
      isLoading={isPending}
      filterPlaceholder="Filter disclosures…"
      emptyMessage="No disclosures."
    />
  );
}
