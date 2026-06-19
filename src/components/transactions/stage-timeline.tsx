import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Stage, StageStatus } from "@/lib/data/stages";

const DOT: Record<StageStatus, string> = {
  complete: "bg-success border-success",
  current: "bg-accent border-accent ring-2 ring-accent/30",
  upcoming: "bg-card border-border",
  blocked: "bg-danger border-danger",
};

const TEXT: Record<StageStatus, string> = {
  complete: "text-foreground",
  current: "text-foreground font-medium",
  upcoming: "text-muted-foreground",
  blocked: "text-danger",
};

export function StageTimeline({
  listingId,
  stages,
}: {
  listingId: string;
  stages: Stage[];
}) {
  return (
    <ol className="flex flex-col md:flex-row">
      {stages.map((stage, index) => {
        const last = index === stages.length - 1;
        const body = (
          <div className="flex items-center gap-3 md:flex-col md:items-center md:gap-2 md:text-center">
            <span
              className={cn(
                "h-3.5 w-3.5 shrink-0 rounded-full border-2",
                DOT[stage.status],
              )}
              aria-hidden
            />
            <span className={cn("text-sm md:max-w-32", TEXT[stage.status])}>
              {stage.label}
              <span className="sr-only"> — {stage.status}</span>
              {stage.dueAt ? (
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  due {stage.dueAt}
                </span>
              ) : null}
            </span>
          </div>
        );

        return (
          <li
            key={stage.key}
            aria-current={stage.status === "current" ? "step" : undefined}
            className="relative flex flex-1 items-start md:flex-col md:items-center"
          >
            {!last ? (
              <span
                aria-hidden
                className="absolute left-[6px] top-6 h-[calc(100%-1rem)] w-px bg-border md:left-1/2 md:top-[7px] md:h-px md:w-full"
              />
            ) : null}
            {stage.segment ? (
              <Link
                href={`/transactions/${listingId}/${stage.segment}`}
                className="z-10 rounded-md px-1 py-2 hover:bg-muted md:py-3"
              >
                {body}
              </Link>
            ) : (
              <div className="z-10 px-1 py-2 md:py-3">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
