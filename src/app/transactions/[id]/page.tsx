import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getStages } from "@/lib/data/stages";
import { getNetSheet, getOffersOverTime } from "@/lib/data/analytics";
import { StageTimelineLive } from "@/components/transactions/stage-timeline-live";
import { BarChart } from "@/components/ui/bar-chart";
import { Card, CardContent } from "@/components/ui/card";

export default async function TransactionOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.transactionIds.includes(id)) redirect("/signin");

  const [stages, netSheet, offersOverTime] = await Promise.all([
    getStages(id),
    getNetSheet(id),
    getOffersOverTime(id),
  ]);

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">Transaction overview</h1>
      <p className="mt-1 text-sm text-muted-foreground">{id}</p>

      <Card className="mt-8">
        <CardContent className="p-6">
          <StageTimelineLive listingId={id} initial={stages} />
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <BarChart
              title="Net sheet"
              data={netSheet}
              format={(n) => `$${Math.round(n / 1000)}k`}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <BarChart title="Offers over time" data={offersOverTime} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
