"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { fetchRepairs } from "@/lib/data/transactions-client";
import type { RepairItem } from "@/lib/data/transaction-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { respondRepairAction } from "./actions";

export function RepairsList({ listingId }: { listingId: string }) {
  const queryClient = useQueryClient();
  const key = queryKeys.repairs(listingId);

  const { data: repairs = [], isError } = useQuery({
    queryKey: key,
    queryFn: () => fetchRepairs(listingId),
  });

  const respond = useMutation({
    mutationFn: (repairId: string) => respondRepairAction(listingId, repairId),
    onMutate: async (repairId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<RepairItem[]>(key);
      queryClient.setQueryData<RepairItem[]>(key, (current) =>
        current?.map((r) =>
          r.repairId === repairId ? { ...r, status: "responded" } : r,
        ),
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  if (isError) {
    return <p className="mt-6 text-sm text-danger">Couldn’t load repairs.</p>;
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {repairs.map((repair) => (
        <li
          key={repair.repairId}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium">{repair.title}</span>
            <div className="flex items-center gap-3 text-sm">
              <Badge>{repair.status}</Badge>
              {repair.status === "requested" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => respond.mutate(repair.repairId)}
                >
                  Respond
                </Button>
              ) : null}
            </div>
          </div>
          {repair.note ? (
            <p className="mt-1 text-sm text-muted-foreground">{repair.note}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
