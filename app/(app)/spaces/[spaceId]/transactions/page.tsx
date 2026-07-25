"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useSpaceTransactions } from "@/lib/hooks/use-spaces";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { buttonClasses } from "@/components/ui/button";

export default function SpaceTransactionsPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data: transactions, isLoading, error } = useSpaceTransactions(spaceId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-text">Transactions</h2>
        <Link
          href={`/spaces/${spaceId}/transactions/new`}
          className={buttonClasses("primary")}
        >
          <Plus size={18} /> Add transaction
        </Link>
      </div>

      {isLoading && <p className="text-secondary">Loading…</p>}
      {error && <p className="text-negative">Could not load transactions.</p>}
      {transactions && transactions.length === 0 && (
        <p className="text-secondary">No transactions yet.</p>
      )}

      <div className="flex flex-col gap-2">
        {transactions?.map((tx) => (
          <TransactionCard key={tx.id} tx={tx} spaceId={spaceId} />
        ))}
      </div>
    </div>
  );
}
