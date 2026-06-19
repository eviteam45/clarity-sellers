import "server-only";
import { globalStore } from "./global-store";

export interface DocumentRecord {
  documentId: string;
  name: string;
  status: "processing" | "processed" | "failed";
  summary?: string;
}

const store = globalStore(
  "documents",
  () => new Map<string, DocumentRecord[]>(),
);

function seedFor(listingId: string): DocumentRecord[] {
  return [
    {
      documentId: `${listingId}-rla`,
      name: "Residential Listing Agreement",
      status: "processed",
      summary: "Signed",
    },
    {
      documentId: `${listingId}-disc`,
      name: "Seller Disclosure (TDS)",
      status: "processing",
    },
    {
      documentId: `${listingId}-insp`,
      name: "Home Inspection Report",
      status: "processing",
    },
  ];
}

function ensure(listingId: string): DocumentRecord[] {
  let docs = store.get(listingId);
  if (!docs) {
    docs = seedFor(listingId);
    store.set(listingId, docs);
  }
  return docs;
}

export async function getDocuments(listingId: string): Promise<DocumentRecord[]> {
  return ensure(listingId).map((doc) => ({ ...doc }));
}

export async function markProcessed(
  listingId: string,
  documentId: string,
  summary = "AI processing complete",
): Promise<DocumentRecord | null> {
  const docs = ensure(listingId);
  const doc = docs.find((d) => d.documentId === documentId);
  if (!doc) return null;
  doc.status = "processed";
  doc.summary = summary;
  return { ...doc };
}
