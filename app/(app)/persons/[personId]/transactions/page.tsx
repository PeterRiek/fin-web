"use client";

import { useParams } from "next/navigation";
import { Receipt } from "lucide-react";
import { usePersonTransactions } from "@/lib/hooks/use-persons";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { groupTransactionsForDisplay } from "@/lib/domain/transaction";
import { EmptyState } from "@/components/ui/empty-state";

export default function PersonTransactionsPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: transactions, isLoading, error } = usePersonTransactions(personId);

  const sorted = [...(transactions ?? [])].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h2 className="mb-6 text-lg font-semibold text-text">Transactions</h2>

      {isLoading && <p className="text-secondary">Loading…</p>}
      {error && <p className="text-negative">Could not load transactions.</p>}
      {sorted.length === 0 && !isLoading && (
        <EmptyState icon={Receipt} message="No transactions yet." />
      )}

      <div className="flex flex-col gap-2">
        {groupTransactionsForDisplay(sorted).map(({ tx, linked }) => (
          <TransactionCard key={tx.id} tx={tx} linked={linked} spaceId={tx.space_id} />
        ))}
      </div>
    </div>
  );
}
