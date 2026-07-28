"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Input } from "@/components/ui/input";
import { usePersons } from "@/lib/hooks/use-persons";
import { useSpacePersons } from "@/lib/hooks/use-spaces";
import {
  useAddPersonToSpace,
  useLinkPersonToSpace,
} from "@/lib/hooks/use-space-members-mutations";

export function AddPersonForm({ spaceId }: { spaceId: number }) {
  const { data: allPersons = [] } = usePersons();
  const { data: spacePersons = [] } = useSpacePersons(spaceId);
  const linkPerson = useLinkPersonToSpace(spaceId);
  const createPerson = useAddPersonToSpace(spaceId);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const spacePersonIds = new Set(spacePersons.map((p) => p.id));
  const trimmed = query.trim();
  const filtered = allPersons
    .filter((p) => !spacePersonIds.has(p.id))
    .filter((p) => p.name.toLowerCase().includes(trimmed.toLowerCase()));
  const exactMatch = filtered.find(
    (p) => p.name.toLowerCase() === trimmed.toLowerCase()
  );
  const pending = linkPerson.isPending || createPerson.isPending;

  async function selectExisting(personId: number) {
    await linkPerson.mutateAsync(personId);
    setQuery("");
    setOpen(false);
  }

  async function createNew() {
    if (!trimmed) return;
    await createPerson.mutateAsync(trimmed);
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (exactMatch) {
        selectExisting(exactMatch.id);
      } else if (trimmed) {
        createNew();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative mb-3">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />
        <Input
          id="add-person-name"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search or add a person…"
          className="pl-9"
        />
      </div>
      {open && (
        <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-sm border border-secondary bg-background shadow-lg">
          {filtered.length === 0 && !trimmed && (
            <p className="px-3 py-2 text-sm text-secondary">No persons found</p>
          )}
          {filtered.map((person) => (
            <button
              key={person.id}
              type="button"
              disabled={pending}
              onClick={() => selectExisting(person.id)}
              className="block w-full px-3 py-2 text-left text-sm text-text hover:bg-secondary/20"
            >
              {person.name}
            </button>
          ))}
          {trimmed && !exactMatch && (
            <button
              type="button"
              disabled={pending}
              onClick={createNew}
              className={cn(
                "flex w-full items-center gap-1.5 px-3 py-2 text-left text-sm font-medium text-accent hover:bg-secondary/20",
                filtered.length > 0 && "border-t border-secondary"
              )}
            >
              <Plus size={14} />
              Create Person: {trimmed}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
