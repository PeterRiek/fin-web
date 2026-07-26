"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  transactionBasicsSchema,
  type TransactionBasicsValues,
} from "@/lib/validation/transaction";
import { useSpacePersons } from "@/lib/hooks/use-spaces";
import {
  useCreateExpense,
  useUpdateExpense,
} from "@/lib/hooks/use-transaction-mutations";
import {
  remainingToAllocate,
  shareFromContribution,
} from "@/lib/domain/split";
import { transactionAmount, payerContributions } from "@/lib/domain/transaction";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Expandable } from "@/components/ui/expandable";
import {
  PersonAccountField,
  type PersonAccountValue,
} from "./person-account-field";
import { SplitEditor, type EditableSplitRow } from "./split-editor";
import { CategoryPicker } from "./category-picker";
import type { PersonOut, TransactionDetailOut } from "@/lib/api/types";

const todayIso = () => new Date().toISOString().slice(0, 10);

/** Reconstructs the split editor's state from a saved transaction, matching contributions to persons by name. */
function splitFromTransaction(
  tx: TransactionDetailOut,
  persons: PersonOut[]
): { paidBy: PersonAccountValue; split: EditableSplitRow[] } {
  const amount = transactionAmount(tx);
  const payer = payerContributions(tx)[0];
  const split = tx.contributions.map((c) => {
    const person = persons.find((p) => p.name === c.person_name);
    return {
      personId: person?.id ?? -1,
      personName: c.person_name,
      accountId: c.account_id,
      amount: shareFromContribution(c.liability_amount, c.account_id === payer?.account_id, amount),
    };
  });
  const payerPerson = payer ? persons.find((p) => p.name === payer.person_name) : undefined;
  return {
    paidBy: { personId: payerPerson?.id ?? null, accountId: payer?.account_id ?? null },
    split,
  };
}

export function ExpenseForm({
  spaceId,
  onDone,
  editing,
}: {
  spaceId: number;
  onDone: () => void;
  /** When set, edits this transaction instead of creating a new one. */
  editing?: TransactionDetailOut;
}) {
  const { data: persons = [] } = useSpacePersons(spaceId);
  const createExpense = useCreateExpense(spaceId);
  const updateExpense = useUpdateExpense(spaceId);
  const [formError, setFormError] = useState<string | null>(null);

  const [paidBy, setPaidBy] = useState<PersonAccountValue>({
    personId: null,
    accountId: null,
  });
  const [split, setSplit] = useState<EditableSplitRow[]>([]);
  const [categoryIds, setCategoryIds] = useState<number[]>(
    editing?.categories.map((c) => c.id) ?? []
  );

  // Reconstructing paidBy/split needs `persons` to match contributions'
  // person_name back to a personId — but useSpacePersons resolves async, so
  // this can't be a useState initializer (it'd run before persons loads).
  // Runs once, as soon as persons becomes available.
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!editing || initializedRef.current || persons.length === 0) return;
    const initial = splitFromTransaction(editing, persons);
    setPaidBy(initial.paidBy);
    setSplit(initial.split);
    initializedRef.current = true;
  }, [editing, persons]);

  // Payer auto-included as a split row (per DESIGN.md), and their row's
  // account kept in sync if the account is picked after the person. This
  // runs directly in the change handler (not an effect) since it's derived
  // state reacting to a user action, not a subscription to an external system.
  function handlePaidByChange(value: PersonAccountValue) {
    setPaidBy(value);
    if (value.personId == null) return;
    const person = persons.find((p) => p.id === value.personId);
    if (!person) return;
    setSplit((prev) => {
      if (prev.some((r) => r.personId === person.id)) {
        return prev.map((r) =>
          r.personId === person.id ? { ...r, accountId: value.accountId } : r
        );
      }
      return [
        { personId: person.id, personName: person.name, accountId: value.accountId, amount: 0 },
        ...prev,
      ];
    });
  }

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionBasicsValues>({
    resolver: zodResolver(transactionBasicsSchema),
    defaultValues: editing
      ? {
          title: editing.title,
          amount: transactionAmount(editing),
          date: editing.date,
          description: editing.description ?? undefined,
        }
      : { date: todayIso() },
  });

  const amount = Number(useWatch({ control, name: "amount" })) || 0;
  // Solo (only the payer in the split) always covers 100% — there's nothing
  // to divide until a second person is added, so this stays derived rather
  // than stored, and the lone row's amount can't drift from the total.
  const effectiveSplit = split.length === 1 ? [{ ...split[0], amount }] : split;
  const remaining = remainingToAllocate(amount, effectiveSplit);
  const allRowsHaveAccounts = effectiveSplit.every((r) => r.accountId != null);
  const canSubmit =
    paidBy.accountId != null &&
    amount > 0 &&
    remaining === 0 &&
    effectiveSplit.length > 0 &&
    allRowsHaveAccounts;

  async function onSubmit(values: TransactionBasicsValues) {
    setFormError(null);
    if (!paidBy.accountId) return;
    try {
      const input = {
        spaceId,
        title: values.title,
        amount: values.amount,
        date: values.date,
        description: values.description,
        paidByAccountId: paidBy.accountId,
        categoryIds,
        split: effectiveSplit.map((r) => ({ accountId: r.accountId as number, amount: r.amount })),
      };
      if (editing) {
        await updateExpense.mutateAsync({
          ...input,
          transactionId: editing.id,
          existingContributions: editing.contributions,
          existingCategoryIds: editing.categories.map((c) => c.id),
        });
      } else {
        await createExpense.mutateAsync(input);
      }
      onDone();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not save transaction."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="expense-title">Title</Label>
        <Input id="expense-title" autoFocus {...register("title")} />
        <FieldError message={errors.title?.message} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="expense-amount">Amount</Label>
          <Input
            id="expense-amount"
            type="number"
            step="0.01"
            inputMode="decimal"
            {...register("amount", { valueAsNumber: true })}
          />
          <FieldError message={errors.amount?.message} />
        </div>
        <div>
          <Label htmlFor="expense-date">Date</Label>
          <Input id="expense-date" type="date" {...register("date")} />
          <FieldError message={errors.date?.message} />
        </div>
      </div>

      <PersonAccountField
        label="Paid by"
        persons={persons}
        value={paidBy}
        onChange={handlePaidByChange}
      />

      <Expandable
        title="Split with others"
        defaultOpen={(editing?.contributions.length ?? 0) > 1}
      >
        <SplitEditor
          rows={effectiveSplit}
          onRowsChange={setSplit}
          totalAmount={amount}
          availablePersons={persons}
        />
      </Expandable>

      <Expandable title="Description & category" defaultOpen={!!editing?.description || (editing?.categories.length ?? 0) > 0}>
        <CategoryPicker value={categoryIds} onChange={setCategoryIds} />
        <div>
          <Label htmlFor="expense-description">Description</Label>
          <Input id="expense-description" {...register("description")} />
        </div>
      </Expandable>

      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting || !canSubmit} className="mt-2">
        {isSubmitting ? "Saving…" : editing ? "Save changes" : "Add transaction"}
      </Button>
    </form>
  );
}
