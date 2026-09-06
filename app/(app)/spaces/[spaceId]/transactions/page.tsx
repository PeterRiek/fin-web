"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus, Receipt } from "lucide-react";
import { useSpaceTransactions } from "@/lib/hooks/use-spaces";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { TransactionFilterBar } from "@/components/transactions/transaction-filter-bar";
import {
  applyTransactionFilters,
  collectCategoryNames,
  DEFAULT_TRANSACTION_FILTERS,
  groupTransactionsForDisplay,
} from "@/lib/domain/transaction";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function SpaceTransactionsPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data: transactions, isLoading, error } = useSpaceTransactions(spaceId);
  const [filters, setFilters] = useState(DEFAULT_TRANSACTION_FILTERS);

  const items = useMemo(
    () => (transactions ? groupTransactionsForDisplay(transactions) : []),
    [transactions]
  );
  const categories = useMemo(() => collectCategoryNames(items), [items]);
  const filteredItems = useMemo(
    () => applyTransactionFilters(items, filters),
    [items, filters]
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div className="pt-6">
        <h2 className="mb-6 text-lg font-semibold text-text">Transactions</h2>

        {isLoading && <SkeletonRows count={4} />}
        {error && <p className="text-negative">Could not load transactions.</p>}

        {items.length > 0 && (
          <TransactionFilterBar filters={filters} onChange={setFilters} categories={categories} />
        )}

        {transactions && items.length === 0 && (
          <EmptyState icon={Receipt} message="No transactions yet." />
        )}
        {items.length > 0 && filteredItems.length === 0 && (
          <EmptyState icon={Receipt} message="No transactions match your filters." />
        )}

        <div className="flex flex-col gap-2 pb-6">
          {filteredItems.map(({ tx, linked }) => (
            <TransactionCard key={tx.id} tx={tx} linked={linked} spaceId={spaceId} />
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-center py-3">
        <Link
          href={`/spaces/${spaceId}/transactions/new`}
          className={buttonClasses("primary")}
        >
          <Plus size={18} /> Add transaction
        </Link>
      </div>
    </div>
  );
}
