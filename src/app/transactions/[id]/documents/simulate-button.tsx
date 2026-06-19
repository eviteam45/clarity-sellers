"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { simulateProcessed } from "./actions";

export function SimulateButton({
  txnId,
  documentId,
  name,
}: {
  txnId: string;
  documentId: string;
  name: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(() => simulateProcessed(txnId, documentId, name))
      }
    >
      {pending ? "Sending…" : "Simulate AI finished"}
    </Button>
  );
}
