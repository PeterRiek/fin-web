"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/input";

export type SearchSelectOption = {
  value: number;
  label: string;
};

export function SearchSelect({
  options,
  value,
  onChange,
  placeholder = "Search…",
  emptyText = "No matches",
  className,
}: {
  options: SearchSelectOption[];
  value: number | null;
  onChange: (value: number) => void;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  function selectOption(option: SearchSelectOption) {
    onChange(option.value);
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "Tab") {
      // Mobile keyboards often send Tab (not Enter) for the "go/next"
      // action, so both need to commit the match. Tab still needs to move
      // focus on afterward, so only Enter is prevented outright.
      if (e.key === "Enter") e.preventDefault();
      if (!open || filtered.length === 0) return;
      const exact = filtered.find(
        (o) => o.label.toLowerCase() === query.trim().toLowerCase()
      );
      selectOption(exact ?? filtered[0]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />
        <Input
          value={open ? query : (selected?.label ?? "")}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-9"
        />
      </div>
      {open && (
        <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-sm border border-secondary bg-background shadow-lg">
          {filtered.length === 0 && (
            <p className="px-3 py-2 text-sm text-secondary">{emptyText}</p>
          )}
          {filtered.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => selectOption(option)}
              className={cn(
                "block w-full px-3 py-2 text-left text-sm text-text hover:bg-secondary/20",
                option.value === value && "bg-secondary/20 font-medium"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
