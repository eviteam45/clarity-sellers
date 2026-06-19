"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { fetchStages } from "@/lib/data/transactions-client";
import type { Stage } from "@/lib/data/stages";
import { StageTimeline } from "./stage-timeline";

export function StageTimelineLive({
  listingId,
  initial,
}: {
  listingId: string;
  initial: Stage[];
}) {
  const { data: stages = initial } = useQuery({
    queryKey: queryKeys.stages(listingId),
    queryFn: () => fetchStages(listingId),
    initialData: initial,
  });

  return <StageTimeline listingId={listingId} stages={stages} />;
}
