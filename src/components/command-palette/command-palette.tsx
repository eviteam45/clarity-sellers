"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Command {
  id: string;
  label: string;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const id = params?.id ?? "demo-txn";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = useMemo<Command[]>(
    () => [
      { id: "overview", label: "Go to Overview", run: () => router.push(`/transactions/${id}`) },
      { id: "documents", label: "Go to Documents", run: () => router.push(`/transactions/${id}/documents`) },
      { id: "offers", label: "Go to Offers", run: () => router.push(`/transactions/${id}/offers`) },
      { id: "disclosures", label: "Go to Disclosures", run: () => router.push(`/transactions/${id}/disclosures`) },
      { id: "repairs", label: "Go to Repairs", run: () => router.push(`/transactions/${id}/repairs`) },
      { id: "notifications", label: "Open Notifications", run: () => router.push("/notifications") },
      {
        id: "theme",
        label: "Toggle theme",
        run: () => {
          const el = document.documentElement;
          const dark = !el.classList.contains("dark");
          el.classList.toggle("dark", dark);
          try {
            localStorage.setItem("theme", dark ? "dark" : "light");
          } catch {
          }
        },
      },
    ],
    [router, id],
  );

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()),
  );

  const run = (index: number) => {
    const cmd = filtered[index];
    if (!cmd) return;
    cmd.run();
    setOpen(false);
    setQuery("");
    setActive(0);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg p-0">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="p-2">
          <Input
            autoFocus
            placeholder="Type a command…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}

            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(filtered.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                run(active);
              }
            }}
          />
        </div>
        <ul className="max-h-72 overflow-auto px-2 pb-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              No commands
            </li>
          ) : (
            filtered.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => run(i)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm ${i === active ? "bg-muted" : ""}`}
                >
                  {c.label}
                </button>
              </li>
            ))
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
