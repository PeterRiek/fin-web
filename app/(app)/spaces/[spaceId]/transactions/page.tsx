"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus, Receipt } from "lucide-react";
import { useSpaceTransactions } from "@/lib/hooks/use-spaces";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { groupTransactionsForDisplay } from "@/lib/domain/transaction";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function SpaceTransactionsPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data: transactions, isLoading, error } = useSpaceTransactions(spaceId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div className="pt-6">
        <h2 className="mb-6 text-lg font-semibold text-text">Transactions</h2>

        {isLoading && <p className="text-secondary">Loading…</p>}
        {error && <p className="text-negative">Could not load transactions.</p>}
        {transactions && transactions.length === 0 && (
          <EmptyState icon={Receipt} message="No transactions yet." />
        )}

        <div className="flex flex-col gap-2 pb-6">
          {transactions &&
            groupTransactionsForDisplay(transactions).map(({ tx, linked }) => (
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
