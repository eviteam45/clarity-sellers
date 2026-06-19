import "server-only";
import type { ChartDatum } from "@/components/ui/bar-chart";

export async function getNetSheet(_listingId: string): Promise<ChartDatum[]> {
  return [
    { label: "Sale", value: 815_000 },
    { label: "Payoff", value: 430_000 },
    { label: "Commission", value: 40_750 },
    { label: "Repairs", value: 6_500 },
    { label: "Net", value: 337_750 },
  ];
}

export async function getOffersOverTime(
  _listingId: string,
): Promise<ChartDatum[]> {
  return [
    { label: "Wk 1", value: 1 },
    { label: "Wk 2", value: 2 },
    { label: "Wk 3", value: 2 },
    { label: "Wk 4", value: 4 },
  ];
}
