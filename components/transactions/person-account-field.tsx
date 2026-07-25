"use client";

import { useEffect } from "react";
import type { PersonOut } from "@/lib/api/types";
import { usePersonAccounts } from "@/lib/hooks/use-persons";
import { Select } from "@/components/ui/select";
import { Label, FieldError } from "@/components/ui/input";

export type PersonAccountValue = {
  personId: number | null;
  accountId: number | null;
};

export function PersonAccountField({
  label,
  persons,
  value,
  onChange,
  error,
}: {
  label: string;
  persons: PersonOut[];
  value: PersonAccountValue;
  onChange: (value: PersonAccountValue) => void;
  error?: string;
}) {
  const { data: accounts } = usePersonAccounts(value.personId);

  useEffect(() => {
    if (accounts && accounts.length === 1 && value.accountId == null) {
      onChange({ ...value, accountId: accounts[0].id });
    }
    // Only re-run when the fetched account list itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  return (
    <div>
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={value.personId ?? ""}
          onChange={(e) =>
            onChange({
              personId: e.target.value ? Number(e.target.value) : null,
              accountId: null,
            })
          }
        >
          <option value="">Person…</option>
          {persons.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          value={value.accountId ?? ""}
          disabled={!value.personId}
          onChange={(e) =>
            onChange({
              ...value,
              accountId: e.target.value ? Number(e.target.value) : null,
            })
          }
        >
          <option value="">Account…</option>
          {accounts?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
      </div>
      <FieldError message={error} />
    </div>
  );
}
