"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { DocumentRecord } from "@/lib/data/documents";

const PAGES = 3;

export function DocumentPreview({ doc }: { doc: DocumentRecord }) {
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          Preview
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogTitle>{doc.name}</DialogTitle>

        <div className="mt-4 flex flex-col gap-4 md:flex-row">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                aria-label="Zoom out"
              >
                −
              </Button>
              <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
                aria-label="Zoom in"
              >
                +
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setZoom(1)}>
                Fit
              </Button>
              <span className="ml-auto text-muted-foreground">
                Page {page} / {PAGES}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous page"
              >
                ‹
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((p) => Math.min(PAGES, p + 1))}
                disabled={page === PAGES}
                aria-label="Next page"
              >
                ›
              </Button>
            </div>

            <div className="mt-2 max-h-[60vh] overflow-auto rounded-md border border-border bg-muted p-4">
              <div
                className="mx-auto aspect-[8.5/11] w-full max-w-md bg-card shadow"
                style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
              >
                <div className="p-6 text-sm text-muted-foreground">
                  Page {page} of {doc.name}
                </div>
              </div>
            </div>
          </div>

          <aside className="w-full shrink-0 rounded-md border border-border p-4 md:w-64">
            <h3 className="text-sm font-semibold">AI summary</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {doc.summary ??
                (doc.status === "processing"
                  ? "Processing…"
                  : "No summary yet.")}
            </p>
            <h4 className="mt-4 text-xs font-semibold uppercase text-muted-foreground">
              Key points
            </h4>
            <ul className="mt-1 list-disc pl-4 text-sm text-muted-foreground">
              <li>Auto-extracted clauses</li>
              <li>Signatures detected</li>
              <li>No anomalies flagged</li>
            </ul>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}
