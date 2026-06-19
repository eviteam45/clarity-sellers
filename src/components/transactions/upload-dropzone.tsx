"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface UploadItem {
  id: string;
  name: string;
  progress: number;
  status: "uploading" | "done" | "error";
}

export function UploadDropzone({ listingId }: { listingId: string }) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  function addFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) startUpload(file.name);
  }

  function startUpload(name: string) {
    const id = `${Date.now()}-${name}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [...prev, { id, name, progress: 0, status: "uploading" }]);
    runProgress(id);
  }

  function runProgress(id: string) {
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? {
                ...it,
                progress: Math.min(100, it.progress + 20),
                status: it.progress + 20 >= 100 ? "done" : "uploading",
              }
            : it,
        ),
      );
      if (ticks >= 5) {
        clearInterval(interval);
        queryClient.invalidateQueries({
          queryKey: queryKeys.documents(listingId),
        });
      }
    }, 300);
  }

  function retry(id: string) {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, progress: 0, status: "uploading" } : it,
      ),
    );
    runProgress(id);
  }

  return (
    <div className="mt-8">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center",
          dragging ? "border-accent bg-accent/5" : "border-border",
        )}
      >
        <p className="text-sm text-muted-foreground">
          Drag &amp; drop documents here
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          Browse files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="sr-only"
          onChange={(e) => addFiles(e.target.files)}
          aria-label="Upload documents"
        />
      </div>

      {items.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {items.map((it) => (
            <li
              key={it.id}
              className="flex items-center gap-3 rounded-md border border-border p-2 text-sm"
            >
              <span className="flex-1 truncate">{it.name}</span>
              {it.status === "error" ? (
                <>
                  <span className="text-danger">Failed</span>
                  <Button variant="ghost" size="sm" onClick={() => retry(it.id)}>
                    Retry
                  </Button>
                </>
              ) : it.status === "done" ? (
                <span className="text-success">Done</span>
              ) : (
                <div
                  className="h-1.5 w-24 overflow-hidden rounded bg-muted"
                  role="progressbar"
                  aria-valuenow={it.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full bg-accent transition-[width]"
                    style={{ width: `${it.progress}%` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
