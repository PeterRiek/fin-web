"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  transactionBasicsSchema,
  type TransactionBasicsValues,
} from "@/lib/validation/transaction";
import { useSpacePersons } from "@/lib/hooks/use-spaces";
import { useCreateTransfer } from "@/lib/hooks/use-transaction-mutations";
import { ApiError } from "@/lib/api/errors";
import { todayIso } from "@/lib/utils/date";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Expandable } from "@/components/ui/expandable";
import {
  PersonAccountField,
  type PersonAccountValue,
} from "./person-account-field";
import { CategoryPicker } from "./category-picker";
import { TransactionBasicsFields } from "./transaction-basics-fields";

export function TransferForm({
  spaceId,
  onDone,
}: {
  spaceId: number;
  onDone: () => void;
}) {
  const { data: persons = [] } = useSpacePersons(spaceId);
  const createTransfer = useCreateTransfer(spaceId);
  const [formError, setFormError] = useState<string | null>(null);
  const [from, setFrom] = useState<PersonAccountValue>({
    personId: null,
    accountId: null,
  });
  const [to, setTo] = useState<PersonAccountValue>({
    personId: null,
    accountId: null,
  });
  const [affectsBalance, setAffectsBalance] = useState(false);
  const [categoryIds, setCategoryIds] = useState<number[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransactionBasicsValues>({
    ...LIVE_VALIDATION,
    resolver: zodResolver(transactionBasicsSchema),
    defaultValues: { date: todayIso() },
  });

  const sameAccount =
    from.accountId != null && from.accountId === to.accountId;
  const canSubmit =
    from.accountId != null && to.accountId != null && !sameAccount;

  async function onSubmit(values: TransactionBasicsValues) {
    setFormError(null);
    if (!from.accountId || !to.accountId) return;
    try {
      await createTransfer.mutateAsync({
        spaceId,
        title: values.title,
        amount: values.amount,
        date: values.date,
        description: values.description,
        fromAccountId: from.accountId,
        toAccountId: to.accountId,
        affectsBalance,
        categoryIds,
      });
      onDone();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not create transfer."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <TransactionBasicsFields idPrefix="transfer" register={register} errors={errors} />

      <PersonAccountField label="From: sender" persons={persons} value={from} onChange={setFrom} />
      <PersonAccountField label="To: recipient" persons={persons} value={to} onChange={setTo} />
      {sameAccount && (
        <p className="text-sm text-negative">From and To must be different accounts.</p>
      )}

      <label className="flex items-start gap-2.5 text-sm text-text">
        <input
          type="checkbox"
          checked={affectsBalance}
          onChange={(e) => setAffectsBalance(e.target.checked)}
          className="mt-0.5 size-4 rounded-sm border-secondary accent-primary"
        />
        <span>
          <span className="font-medium">Settles a debt</span> — counts toward
          who-owes-whom balances, like a repayment. Leave unchecked for a plain
          transfer or gift that shouldn&apos;t affect balances.
        </span>
      </label>

      <Expandable title="Description & category">
        <CategoryPicker value={categoryIds} onChange={setCategoryIds} />
        <div>
          <Label htmlFor="transfer-description">Description</Label>
          <Input id="transfer-description" {...register("description")} />
        </div>
      </Expandable>

      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting || !canSubmit} className="mt-2">
        {isSubmitting ? "Adding…" : "Add transaction"}
      </Button>
    </form>
  );
}
