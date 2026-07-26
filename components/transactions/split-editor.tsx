"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { PersonOut } from "@/lib/api/types";
import { remainingToAllocate } from "@/lib/domain/split";
import { usePersonAccounts } from "@/lib/hooks/use-persons";
import { Select } from "@/components/ui/select";
import { SearchSelect } from "@/components/ui/search-select";
import { Input } from "@/components/ui/input";

export type EditableSplitRow = {
  personId: number;
  personName: string;
  accountId: number | null;
  amount: number;
};

function SplitRowFields({
  row,
  onChange,
  onRemove,
  amountLocked,
}: {
  row: EditableSplitRow;
  onChange: (row: EditableSplitRow) => void;
  onRemove: () => void;
  /** True while this is the only row — its share is auto-set to the full amount. */
  amountLocked: boolean;
}) {
  const { data: accounts } = usePersonAccounts(row.personId);

  // Same auto-select-if-only-one-account behavior as PersonAccountField.
  useEffect(() => {
    if (accounts && accounts.length === 1 && row.accountId == null) {
      onChange({ ...row, accountId: accounts[0].id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 truncate text-sm text-text">
        {row.personName}
      </span>
      <Select
        value={row.accountId ?? ""}
        onChange={(e) =>
          onChange({
            ...row,
            accountId: e.target.value ? Number(e.target.value) : null,
          })
        }
        className="flex-1"
      >
        <option value="">Account…</option>
        {accounts?.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </Select>
      <Input
        type="number"
        step="0.01"
        inputMode="decimal"
        value={row.amount === 0 ? "" : row.amount}
        placeholder="0.00"
        disabled={amountLocked}
        title={amountLocked ? "Add another person to split this amount" : undefined}
        onChange={(e) =>
          onChange({ ...row, amount: Number(e.target.value) || 0 })
        }
        className="w-24 shrink-0 text-right tabular-amount disabled:opacity-70"
      />
      <button
        type="button"
        onClick={onRemove}
        className="shrink-0 p-1 text-text/50 hover:text-negative"
        aria-label={`Remove ${row.personName}`}
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function SplitEditor({
  rows,
  onRowsChange,
  totalAmount,
  availablePersons,
}: {
  rows: EditableSplitRow[];
  onRowsChange: (rows: EditableSplitRow[]) => void;
  totalAmount: number;
  availablePersons: PersonOut[];
}) {
  const remaining = remainingToAllocate(totalAmount, rows);
  const addablePersons = availablePersons.filter(
    (p) => !rows.some((r) => r.personId === p.id)
  );

  function updateRow(index: number, row: EditableSplitRow) {
    onRowsChange(rows.map((r, i) => (i === index ? row : r)));
  }
  function removeRow(index: number) {
    onRowsChange(rows.filter((_, i) => i !== index));
  }
  function addPerson(person: PersonOut) {
    onRowsChange([
      ...rows,
      { personId: person.id, personName: person.name, accountId: null, amount: 0 },
    ]);
  }
  function splitEqually() {
    if (rows.length === 0) return;
    const share = Math.round((totalAmount / rows.length) * 100) / 100;
    onRowsChange(rows.map((r) => ({ ...r, amount: share })));
  }

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, i) => (
        <SplitRowFields
          key={row.personId}
          row={row}
          onChange={(r) => updateRow(i, r)}
          onRemove={() => removeRow(i)}
          amountLocked={rows.length === 1}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-3">
          {addablePersons.length > 0 && (
            <SearchSelect
              options={addablePersons.map((p) => ({ value: p.id, label: p.name }))}
              value={null}
              onChange={(personId) => {
                const person = addablePersons.find((p) => p.id === personId);
                if (person) addPerson(person);
              }}
              placeholder="+ Add person"
              emptyText="No more persons"
              className="w-auto min-w-40"
            />
          )}
          <button
            type="button"
            onClick={splitEqually}
            disabled={rows.length === 0}
            className="text-sm font-medium text-accent hover:underline disabled:opacity-50"
          >
            Split equally
          </button>
        </div>
        <span
          className={`tabular-amount text-sm font-medium ${
            remaining === 0
              ? "text-positive"
              : remaining > 0
                ? "text-text/70"
                : "text-negative"
          }`}
        >
          {remaining === 0
            ? "All allocated"
            : remaining > 0
              ? `Remaining: €${remaining.toFixed(2)}`
              : `Over by €${Math.abs(remaining).toFixed(2)}`}
        </span>
      </div>
    </div>
  );
}
