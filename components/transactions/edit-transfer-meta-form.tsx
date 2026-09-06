"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  transferMetaSchema,
  type TransferMetaValues,
} from "@/lib/validation/transaction";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useUpdateTransferMeta } from "@/lib/hooks/use-transaction-mutations";
import { useTransaction } from "@/lib/hooks/use-transactions";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Expandable } from "@/components/ui/expandable";
import { CategoryPicker } from "./category-picker";
import type { TransactionDetailOut } from "@/lib/api/types";

/** Amount/From/To aren't editable here — see DESIGN.md's transfer-edit note. */
export function EditTransferMetaForm({
  spaceId,
  tx,
  onDone,
}: {
  spaceId: number;
  tx: TransactionDetailOut;
  onDone: () => void;
}) {
  const { data: linkedTx } = useTransaction(tx.linked_transaction_id);
  const updateTransferMeta = useUpdateTransferMeta(spaceId);
  const [formError, setFormError] = useState<string | null>(null);
  const [categoryIds, setCategoryIds] = useState<number[]>(
    tx.categories.map((c) => c.id)
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransferMetaValues>({
    ...LIVE_VALIDATION,
    resolver: zodResolver(transferMetaSchema),
    defaultValues: {
      title: tx.title,
      date: tx.date,
      description: tx.description ?? undefined,
    },
  });

  async function onSubmit(values: TransferMetaValues) {
    setFormError(null);
    if (!linkedTx) return;
    try {
      await updateTransferMeta.mutateAsync({
        spaceId,
        outTransactionId: tx.type === "expense" ? tx.id : linkedTx.id,
        inTransactionId: tx.type === "income" ? tx.id : linkedTx.id,
        outType: tx.type === "expense" ? tx.type : linkedTx.type,
        inType: tx.type === "income" ? tx.type : linkedTx.type,
        title: values.title,
        date: values.date,
        description: values.description,
        categoryIds,
        existingCategoryIds: tx.categories.map((c) => c.id),
      });
      onDone();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not save transfer."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <p className="rounded-md bg-secondary/20 p-3 text-sm text-text/70">
        Amount, From, and To can&apos;t be changed here — delete and recreate
        the transfer instead. Title, date, description, and category are
        applied to both linked legs.
      </p>
      <div>
        <Label htmlFor="transfer-meta-title">Title</Label>
        <Input id="transfer-meta-title" autoFocus {...register("title")} />
        <FieldError message={errors.title?.message} />
      </div>
      <div>
        <Label htmlFor="transfer-meta-date">Date</Label>
        <Input id="transfer-meta-date" type="date" {...register("date")} />
        <FieldError message={errors.date?.message} />
      </div>

      <Expandable title="Description & category" defaultOpen>
        <CategoryPicker value={categoryIds} onChange={setCategoryIds} />
        <div>
          <Label htmlFor="transfer-meta-description">Description</Label>
          <Input id="transfer-meta-description" {...register("description")} />
        </div>
      </Expandable>

      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button
        type="submit"
        disabled={isSubmitting || !linkedTx}
        className="mt-2"
      >
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
