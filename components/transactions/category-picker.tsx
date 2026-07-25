"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useCategories, useCreateCategory } from "@/lib/hooks/use-categories";
import { Input } from "@/components/ui/input";

export function CategoryPicker({
  value,
  onChange,
}: {
  value: number[];
  onChange: (ids: number[]) => void;
}) {
  const { data: categories } = useCategories();
  const createCategory = useCreateCategory();
  const [inputValue, setInputValue] = useState("");

  const selected = categories?.filter((c) => value.includes(c.id)) ?? [];
  const unselected =
    categories?.filter(
      (c) =>
        !value.includes(c.id) &&
        c.name.toLowerCase().includes(inputValue.trim().toLowerCase())
    ) ?? [];

  function toggle(id: number) {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  }

  async function handleCreate() {
    const name = inputValue.trim();
    if (!name) return;
    const existing = categories?.find(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      if (!value.includes(existing.id)) onChange([...value, existing.id]);
      setInputValue("");
      return;
    }
    const created = await createCategory.mutateAsync({ name });
    onChange([...value, created.id]);
    setInputValue("");
  }

  return (
    <div>
      {selected.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {selected.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className="inline-flex items-center gap-1 rounded-pill bg-secondary/30 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {c.name}
              <X size={12} />
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add category…"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleCreate();
            }
          }}
        />
        <button
          type="button"
          onClick={handleCreate}
          className="flex min-h-11 shrink-0 items-center justify-center rounded-sm border border-secondary px-3 text-text/70 hover:bg-secondary/20"
          aria-label="Add category"
        >
          <Plus size={18} />
        </button>
      </div>
      {inputValue && unselected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {unselected.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                toggle(c.id);
                setInputValue("");
              }}
              className="rounded-pill border border-secondary/50 px-2.5 py-1 text-xs text-text/80 hover:border-accent"
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
