"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

const STAGES = [
  { segment: "", label: "Overview" },
  { segment: "documents", label: "Documents" },
  { segment: "offers", label: "Offers" },
  { segment: "disclosures", label: "Disclosures" },
  { segment: "repairs", label: "Repairs" },
] as const;

export function StageNav() {
  const pathname = usePathname();
  const params = useParams<{ id: string }>();
  const id = params.id;

  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-border px-6">
      {STAGES.map((stage) => {
        const href = stage.segment
          ? `/transactions/${id}/${stage.segment}`
          : `/transactions/${id}`;
        const active = pathname === href;
        return (
          <Link
            key={stage.segment}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${
              active
                ? "border-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {stage.label}
          </Link>
        );
      })}
    </nav>
  );
}
