import { cn } from "@/lib/utils/cn";

export interface ChartDatum {
  label: string;
  value: number;
}

export function BarChart({
  title,
  data,
  format = (n) => String(n),
  className,
}: {
  title: string;
  data: ChartDatum[];
  format?: (value: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <div
        role="img"
        aria-label={title}
        className="flex h-40 items-end gap-2"
      >
        {data.map((d) => (
          <div
            key={d.label}
            className="flex h-full flex-1 flex-col items-center gap-1"
          >
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t bg-accent"
                style={{ height: `${Math.max(2, (d.value / max) * 100)}%` }}
                title={`${d.label}: ${format(d.value)}`}
              />
            </div>
            <span className="w-full truncate text-center text-xs text-muted-foreground">
              {d.label}
            </span>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
