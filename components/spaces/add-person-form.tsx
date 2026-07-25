"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAddPersonToSpace } from "@/lib/hooks/use-space-members-mutations";

export function AddPersonForm({ spaceId }: { spaceId: number }) {
  const addPerson = useAddPersonToSpace(spaceId);
  const [name, setName] = useState("");

  async function handleAdd() {
    if (!name.trim()) return;
    await addPerson.mutateAsync(name.trim());
    setName("");
  }

  return (
    <div className="mb-3 flex gap-2">
      <Input
        id="add-person-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
          }
        }}
        placeholder="Add a person…"
      />
      <button
        type="button"
        onClick={handleAdd}
        disabled={addPerson.isPending}
        className="flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-sm border border-secondary px-3 text-sm font-medium text-text hover:bg-secondary/20"
      >
        <Plus size={16} /> Add
      </button>
    </div>
  );
}
