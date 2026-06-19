import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart } from "@/components/ui/bar-chart";
import { PrimitivesDemo } from "./primitives-demo";

export default function KitchenSink() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Kitchen sink</h1>
        <p className="text-sm text-muted-foreground">
          UI component library reference — all token-driven, light/dark aware.
        </p>
      </div>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="sm">Small</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="success">Success</Badge>\''
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </Section>

      <Section title="Input">
        <Input placeholder="Type here…" className="max-w-xs" />
      </Section>

      <Section title="Card">
        <Card>
          <CardHeader>
            <CardTitle>Card title</CardTitle>
          </CardHeader>
          <CardContent>Card content sits on the card surface token.</CardContent>
        </Card>
      </Section>

      <Section title="Skeleton">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </Section>

      <Section title="Empty state">
        <EmptyState
          title="Nothing here yet"
          description="Empty, loading, and error states are first-class."
        />
      </Section>

      <Section title="Bar chart (accessible, tabular fallback)">
        <BarChart
          title="Sample"
          data={[
            { label: "A", value: 3 },
            { label: "B", value: 7 },
            { label: "C", value: 5 },
          ]}
        />
      </Section>

      <Section title="Interactive primitives (Radix)">
        <PrimitivesDemo />
      </Section>

      <p className="text-sm text-muted-foreground">
        The DataTable and the ⌘K command palette are demonstrated live in the
        app surfaces.
      </p>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}
