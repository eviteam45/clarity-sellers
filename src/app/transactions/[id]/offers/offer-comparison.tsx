"use client";

import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Offer, OfferRisk } from "@/lib/data/transaction-types";

const RISK_SCORE: Record<OfferRisk, number> = { low: 0, medium: 1, high: 2 };
const RISK_TONE: Record<OfferRisk, "success" | "warning" | "danger"> = {
  low: "success",
  medium: "warning",
  high: "danger",
};

function recommend(offers: Offer[]): Offer | null {
  if (offers.length === 0) return null;
  return [...offers].sort(
    (a, b) => RISK_SCORE[a.risk] - RISK_SCORE[b.risk] || b.amount - a.amount,
  )[0];
}

export function OfferComparisonDialog({ offers }: { offers: Offer[] }) {
  const active = useMemo(
    () => offers.filter((o) => o.status !== "rejected"),
    [offers],
  );
  const best = useMemo(() => recommend(active), [active]);
  const maxAmount = useMemo(
    () => Math.max(0, ...active.map((o) => o.amount)),
    [active],
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" disabled={active.length < 2}>
          Compare
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Compare offers</DialogTitle>
        <DialogDescription>
          Side-by-side, with the highest amount highlighted.
        </DialogDescription>

        {best ? (
          <div className="mt-4 rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm">
            <span className="font-medium">Recommended: {best.buyer}</span> — $
            {best.amount.toLocaleString()} at {best.risk} risk
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-2 py-2 text-left font-medium text-muted-foreground">
                  Field
                </th>
                {active.map((o) => (
                  <th key={o.offerId} className="px-2 py-2 text-left font-medium">
                    {o.buyer}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="px-2 py-2 text-muted-foreground">Amount</td>
                {active.map((o) => (
                  <td
                    key={o.offerId}
                    className={`px-2 py-2 ${o.amount === maxAmount ? "font-semibold text-success" : ""}`}
                  >
                    ${o.amount.toLocaleString()}
                    {o.amount === maxAmount ? " ▲" : ""}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-border">
                <td className="px-2 py-2 text-muted-foreground">Risk</td>
                {active.map((o) => (
                  <td key={o.offerId} className="px-2 py-2">
                    <Badge tone={RISK_TONE[o.risk]}>{o.risk}</Badge>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-2 py-2 text-muted-foreground">Status</td>
                {active.map((o) => (
                  <td key={o.offerId} className="px-2 py-2 capitalize">
                    {o.status}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
