"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransaction } from "@/lib/hooks/use-transactions";
import { useDeleteTransaction } from "@/lib/hooks/use-transaction-mutations";
import { TransactionDetailView } from "./transaction-detail-view";
import { ExpenseForm } from "./expense-form";
import { IncomeForm } from "./income-form";
import { EditTransferMetaForm } from "./edit-transfer-meta-form";

export function TransactionDetailModal({
  spaceId,
  transactionId,
}: {
  spaceId: number;
  transactionId: number;
}) {
  const { data: tx, isLoading, error } = useTransaction(transactionId);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const router = useRouter();
  const deleteTransaction = useDeleteTransaction(spaceId);

  const isTransfer = tx?.linked_transaction_id != null;

  async function handleDelete() {
    if (!tx) return;
    if (!confirm("Delete this transaction? This can't be undone.")) return;
    await deleteTransaction.mutateAsync(tx.id);
    router.back();
  }

  return (
    <Modal
      title={mode === "edit" ? "Edit transaction" : "Transaction"}
      actions={
        tx && mode === "view" ? (
          <button
            onClick={() => setMode("edit")}
            className="rounded-sm p-1.5 text-text/70 transition-colors hover:bg-secondary/20"
            aria-label="Edit"
          >
            <Pencil size={18} />
          </button>
        ) : undefined
      }
    >
      {isLoading && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-40" />
          </div>
          <div className="flex items-baseline justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-20" />
          </div>
          <Skeleton className="h-12 w-full rounded-md" />
          <Skeleton className="h-12 w-full rounded-md" />
        </div>
      )}
      {error && (
        <p className="text-negative">Could not load this transaction.</p>
      )}

      {tx && mode === "view" && <TransactionDetailView tx={tx} />}

      {tx && mode === "edit" && !isTransfer && tx.type === "expense" && (
        <ExpenseForm
          spaceId={spaceId}
          editing={tx}
          onDone={() => setMode("view")}
        />
      )}
      {tx && mode === "edit" && !isTransfer && tx.type === "income" && (
        <IncomeForm
          spaceId={spaceId}
          editing={tx}
          onDone={() => setMode("view")}
        />
      )}
      {tx && mode === "edit" && isTransfer && (
        <EditTransferMetaForm
          spaceId={spaceId}
          tx={tx}
          onDone={() => setMode("view")}
        />
      )}

      {tx && mode === "edit" && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteTransaction.isPending}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-sm border border-negative/40 py-2.5 text-sm font-medium text-negative transition-colors hover:bg-negative/10 disabled:pointer-events-none disabled:opacity-50"
        >
          <Trash2 size={16} />
          {deleteTransaction.isPending ? "Deleting…" : "Delete transaction"}
        </button>
      )}
    </Modal>
  );
}
