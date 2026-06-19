"use client";

import type { DocumentRecord } from "@/lib/data/documents";
import { Badge } from "@/components/ui/badge";
import { DocumentPreview } from "@/components/transactions/document-preview";

export function DocumentCard({ doc }: { doc: DocumentRecord }) {
  const processing = doc.status === "processing";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">{doc.name}</span>
        <div className="flex items-center gap-2">
          <Badge tone={processing ? "warning" : "success"}>
            {processing ? "Processing…" : "Processed"}
          </Badge>
          <DocumentPreview doc={doc} />
        </div>
      </div>
      {doc.summary ? (
        <p className="mt-1 text-sm text-muted-foreground">{doc.summary}</p>
      ) : null}
    </div>
  );
}
