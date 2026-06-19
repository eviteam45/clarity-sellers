"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { queryKeys } from "@/lib/query/keys";
import { fetchOffers } from "@/lib/data/transactions-client";
import type { Offer, OfferRisk, OfferStatus } from "@/lib/data/transaction-types";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OfferComparisonDialog } from "./offer-comparison";
import { counterOfferAction, simulateOfferAction } from "./actions";

const RISK_TONE: Record<OfferRisk, "success" | "warning" | "danger"> = {
  low: "success",
  medium: "warning",
  high: "danger",
};
const STATUS_LABELS: Record<OfferStatus, string> = {
  new: "New",
  countered: "Countered",
  accepted: "Accepted",
  rejected: "Rejected",
};

export function OffersTable({ listingId }: { listingId: string }) {
  const queryClient = useQueryClient();
  const key = queryKeys.offers(listingId);

  const { data: offers = [], isError, isPending } = useQuery({
    queryKey: key,
    queryFn: () => fetchOffers(listingId),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const counter = useMutation({
    mutationFn: (offerId: string) => counterOfferAction(listingId, offerId),
    onMutate: async (offerId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Offer[]>(key);
      queryClient.setQueryData<Offer[]>(key, (current) =>
        current?.map((o) =>
          o.offerId === offerId ? { ...o, status: "countered" } : o,
        ),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
    },
    onSettled: invalidate,
  });

  const simulate = useMutation({
    mutationFn: () => simulateOfferAction(listingId),
    onSettled: invalidate,
  });

  const columns = useMemo<ColumnDef<Offer>[]>(
    () => [
      { accessorKey: "buyer", header: "Buyer" },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => `$${row.original.amount.toLocaleString()}`,
      },
      {
        accessorKey: "risk",
        header: "Risk",
        cell: ({ row }) => (
          <Badge tone={RISK_TONE[row.original.risk]}>{row.original.risk}</Badge>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <Badge>{STATUS_LABELS[row.original.status]}</Badge>,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.status === "new" ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => counter.mutate(row.original.offerId)}
            >
              Counter
            </Button>
          ) : null,
      },
    ],
    [counter],
  );

  return (
    <DataTable
      columns={columns}
      data={offers}
      isError={isError}
      isLoading={isPending}
      enableRowSelection
      filterPlaceholder="Filter offers…"
      emptyMessage="No offers yet — new offers appear here in real time."
      toolbar={
        <div className="flex items-center gap-2">
          <OfferComparisonDialog offers={offers} />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => simulate.mutate()}
            disabled={simulate.isPending}
          >
            {simulate.isPending ? "Adding…" : "Simulate new offer"}
          </Button>
        </div>
      }
    />
  );
}
