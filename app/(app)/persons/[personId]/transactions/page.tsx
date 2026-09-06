"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Receipt } from "lucide-react";
import { usePersonTransactions } from "@/lib/hooks/use-persons";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { TransactionFilterBar } from "@/components/transactions/transaction-filter-bar";
import {
  applyTransactionFilters,
  collectCategoryNames,
  DEFAULT_TRANSACTION_FILTERS,
  groupTransactionsForDisplay,
} from "@/lib/domain/transaction";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function PersonTransactionsPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: transactions, isLoading, error } = usePersonTransactions(personId);
  const [filters, setFilters] = useState(DEFAULT_TRANSACTION_FILTERS);

  const items = useMemo(
    () => groupTransactionsForDisplay(transactions ?? []),
    [transactions]
  );
  const categories = useMemo(() => collectCategoryNames(items), [items]);
  const filteredItems = useMemo(
    () => applyTransactionFilters(items, filters),
    [items, filters]
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h2 className="mb-6 text-lg font-semibold text-text">Transactions</h2>

      {isLoading && <SkeletonRows count={4} />}
      {error && <p className="text-negative">Could not load transactions.</p>}

      {items.length > 0 && (
        <TransactionFilterBar filters={filters} onChange={setFilters} categories={categories} />
      )}

      {items.length === 0 && !isLoading && (
        <EmptyState icon={Receipt} message="No transactions yet." />
      )}
      {items.length > 0 && filteredItems.length === 0 && (
        <EmptyState icon={Receipt} message="No transactions match your filters." />
      )}

      <div className="flex flex-col gap-2">
        {filteredItems.map(({ tx, linked }) => (
          <TransactionCard key={tx.id} tx={tx} linked={linked} spaceId={tx.space_id} />
        ))}
      </div>
    </div>
  );
}
