"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { useTransaction } from "@/lib/hooks/use-transactions";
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

  const isTransfer = tx?.linked_transaction_id != null;
  const kindLabel = !tx
    ? "Transaction"
    : isTransfer
      ? "Transfer"
      : tx.type === "expense"
        ? "Expense"
        : "Income";

  return (
    <Modal
      title={kindLabel}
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
      {isLoading && <p className="text-secondary">Loading…</p>}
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
    </Modal>
  );
}
