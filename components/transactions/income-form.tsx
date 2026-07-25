"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  transactionBasicsSchema,
  type TransactionBasicsValues,
} from "@/lib/validation/transaction";
import { useSpacePersons } from "@/lib/hooks/use-spaces";
import {
  useCreateIncome,
  useUpdateIncome,
} from "@/lib/hooks/use-transaction-mutations";
import { transactionAmount } from "@/lib/domain/transaction";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Expandable } from "@/components/ui/expandable";
import {
  PersonAccountField,
  type PersonAccountValue,
} from "./person-account-field";
import { CategoryPicker } from "./category-picker";
import type { TransactionDetailOut } from "@/lib/api/types";

const todayIso = () => new Date().toISOString().slice(0, 10);

export function IncomeForm({
  spaceId,
  onDone,
  editing,
}: {
  spaceId: number;
  onDone: () => void;
  editing?: TransactionDetailOut;
}) {
  const { data: persons = [] } = useSpacePersons(spaceId);
  const createIncome = useCreateIncome(spaceId);
  const updateIncome = useUpdateIncome(spaceId);
  const [formError, setFormError] = useState<string | null>(null);

  const existingContribution = editing?.contributions[0];

  const [receivedBy, setReceivedBy] = useState<PersonAccountValue>({
    personId: null,
    accountId: existingContribution?.account_id ?? null,
  });
  const [categoryIds, setCategoryIds] = useState<number[]>(
    editing?.categories.map((c) => c.id) ?? []
  );

  // personId can only be resolved once `persons` (async) has loaded — see
  // the identical note in ExpenseForm.
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!existingContribution || initializedRef.current || persons.length === 0) return;
    const person = persons.find((p) => p.name === existingContribution.person_name);
    if (!person) return;
    // One-time sync from the `persons` query resolving — the ref guard
    // above prevents this from re-firing on later renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReceivedBy({ personId: person.id, accountId: existingContribution.account_id });
    initializedRef.current = true;
  }, [existingContribution, persons]);

  const {
    register,
    handleSubmit,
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

  const canSubmit = receivedBy.accountId != null;

  async function onSubmit(values: TransactionBasicsValues) {
    setFormError(null);
    if (!receivedBy.accountId) return;
    try {
      if (editing) {
        await updateIncome.mutateAsync({
          spaceId,
          title: values.title,
          amount: values.amount,
          date: values.date,
          description: values.description,
          receivedByAccountId: receivedBy.accountId,
          categoryIds,
          transactionId: editing.id,
          existingAccountId: existingContribution?.account_id as number,
          existingCategoryIds: editing.categories.map((c) => c.id),
        });
      } else {
        await createIncome.mutateAsync({
          spaceId,
          title: values.title,
          amount: values.amount,
          date: values.date,
          description: values.description,
          receivedByAccountId: receivedBy.accountId,
          categoryIds,
        });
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
        <Label htmlFor="income-title">Title</Label>
        <Input id="income-title" autoFocus {...register("title")} />
        <FieldError message={errors.title?.message} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="income-amount">Amount</Label>
          <Input
            id="income-amount"
            type="number"
            step="0.01"
            inputMode="decimal"
            {...register("amount", { valueAsNumber: true })}
          />
          <FieldError message={errors.amount?.message} />
        </div>
        <div>
          <Label htmlFor="income-date">Date</Label>
          <Input id="income-date" type="date" {...register("date")} />
          <FieldError message={errors.date?.message} />
        </div>
      </div>

      <PersonAccountField
        label="Received by"
        persons={persons}
        value={receivedBy}
        onChange={setReceivedBy}
      />

      <Expandable
        title="Description & category"
        defaultOpen={!!editing?.description || (editing?.categories.length ?? 0) > 0}
      >
        <CategoryPicker value={categoryIds} onChange={setCategoryIds} />
        <div>
          <Label htmlFor="income-description">Description</Label>
          <Input id="income-description" {...register("description")} />
        </div>
      </Expandable>

      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting || !canSubmit} className="mt-2">
        {isSubmitting ? "Saving…" : editing ? "Save changes" : "Add transaction"}
      </Button>
    </form>
  );
}
