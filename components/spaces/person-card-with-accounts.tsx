"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { usePersonAccounts } from "@/lib/hooks/use-persons";
import { useCreateAccount } from "@/lib/hooks/use-accounts";
import { useRemovePersonFromSpace } from "@/lib/hooks/use-space-members-mutations";
import { ApiError } from "@/lib/api/errors";
import type { PersonOut } from "@/lib/api/types";

export function PersonCardWithAccounts({
  spaceId,
  person,
}: {
  spaceId: number;
  person: PersonOut;
}) {
  const { data: accounts } = usePersonAccounts(person.id);
  const createAccount = useCreateAccount();
  const removePerson = useRemovePersonFromSpace(spaceId);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  async function handleAdd() {
    if (!name.trim()) return;
    await createAccount.mutateAsync({ name: name.trim(), person_id: person.id });
    setName("");
    setAdding(false);
  }

  async function handleRemove() {
    if (!confirm(`Remove ${person.name} from this space?`)) return;
    try {
      await removePerson.mutateAsync(person.id);
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Could not remove person.");
    }
  }

  return (
    <div className="rounded-md border border-secondary/40 bg-background p-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={person.name} size={32} />
          <span className="text-[15px] font-medium text-text">{person.name}</span>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          disabled={removePerson.isPending}
          className="rounded-sm p-1.5 text-text/50 hover:bg-negative/10 hover:text-negative"
          aria-label={`Remove ${person.name} from space`}
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-11">
        {accounts?.map((a) => (
          <span
            key={a.id}
            className="rounded-pill bg-secondary/30 px-2.5 py-1 text-xs text-primary"
          >
            {a.name}
          </span>
        ))}
        {adding ? (
          <div className="flex items-center gap-1.5">
            <Input
              autoFocus
              data-field="account-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAdd();
                }
              }}
              placeholder="Account name"
              className="h-8 w-32 py-1 text-xs"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="text-xs font-medium text-accent"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1 rounded-pill border border-dashed border-secondary px-2.5 py-1 text-xs text-text/60 hover:border-accent hover:text-accent"
          >
            <Plus size={12} /> Account
          </button>
        )}
      </div>
    </div>
  );
}
