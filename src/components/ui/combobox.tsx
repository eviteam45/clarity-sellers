"use client";

import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { Button } from "./button";

export interface ComboItem {
  value: string;
  label: string;
}

export function Combobox({
  items,
  value,
  onChange,
  placeholder = "Select…",
}: {
  items: ComboItem[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = items.find((i) => i.value === value);
  const filtered = items.filter((i) =>
    i.label.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm" className="min-w-48 justify-between">
          {selected ? selected.label : placeholder}
          <span aria-hidden>▾</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1">
        <Input
          autoFocus
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search options"
          className="mb-1 h-8"
        />
        <ul className="max-h-56 overflow-auto">
          {filtered.length === 0 ? (
            <li className="px-2 py-2 text-sm text-muted-foreground">No results</li>
          ) : (
            filtered.map((item) => (
              <li key={item.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange?.(item.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted ${
                    item.value === value ? "font-medium" : ""
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
