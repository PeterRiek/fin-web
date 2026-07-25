"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Pencil, X } from "lucide-react";
import { useTransaction } from "@/lib/hooks/use-transactions";
import { TransactionDetailView } from "@/components/transactions/transaction-detail-view";
import { ExpenseForm } from "@/components/transactions/expense-form";
import { IncomeForm } from "@/components/transactions/income-form";
import { EditTransferMetaForm } from "@/components/transactions/edit-transfer-meta-form";

export default function TransactionDetailPage() {
  const params = useParams<{ spaceId: string; transactionId: string }>();
  const spaceId = Number(params.spaceId);
  const transactionId = Number(params.transactionId);
  const router = useRouter();
  const { data: tx, isLoading, error } = useTransaction(transactionId);
  const [mode, setMode] = useState<"view" | "edit">("view");

  const isTransfer = tx?.linked_transaction_id != null;

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-text">Transaction</h1>
        <div className="flex items-center gap-1">
          {tx && mode === "view" && (
            <button
              onClick={() => setMode("edit")}
              className="rounded-sm p-1.5 text-text/70 hover:bg-secondary/20"
              aria-label="Edit"
            >
              <Pencil size={18} />
            </button>
          )}
          <button
            onClick={() => router.push(`/spaces/${spaceId}/transactions`)}
            className="rounded-sm p-1.5 text-text/70 hover:bg-secondary/20"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
      </div>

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
    </div>
  );
}
