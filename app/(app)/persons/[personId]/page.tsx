"use client";

import { useParams } from "next/navigation";
import { Scale, Receipt, Landmark } from "lucide-react";
import { usePersonSummary, usePersonTransactions } from "@/lib/hooks/use-persons";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { groupTransactionsForDisplay } from "@/lib/domain/transaction";
import { StatBox } from "@/components/ui/stat-box";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonRows, SkeletonStatBoxes } from "@/components/ui/skeleton";
import { currency } from "@/lib/utils/currency";

export default function PersonOverviewPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: summary, isLoading, error } = usePersonSummary(personId);
  const { data: transactions } = usePersonTransactions(personId);

  if (isLoading)
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
        <SkeletonStatBoxes />
        <div className="mt-6 flex gap-2">
          <Skeleton className="h-8 w-24 rounded-pill" />
          <Skeleton className="h-8 w-24 rounded-pill" />
        </div>
        <div className="mt-6">
          <SkeletonRows count={3} />
        </div>
      </div>
    );
  if (error || !summary)
    return <p className="p-6 text-negative">Could not load this person.</p>;

  const recent = [...(transactions ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 grid grid-cols-2 gap-3">
        <StatBox
          value={
            summary.net_balance >= 0
              ? `+${currency.format(summary.net_balance)}`
              : `−${currency.format(Math.abs(summary.net_balance))}`
          }
          label="net balance"
          icon={Scale}
        />
        <StatBox value={summary.transaction_count} label="transactions" icon={Receipt} />
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-base font-semibold text-text">Accounts</h2>
        {summary.accounts.length === 0 ? (
          <EmptyState icon={Landmark} message="No accounts yet." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {summary.accounts.map((account) => (
              <span
                key={account.id}
                className="rounded-pill bg-secondary/30 px-3 py-1.5 text-sm text-primary"
              >
                {account.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <h2 className="mb-3 text-base font-semibold text-text">
        Recent transactions
      </h2>
      <div className="flex flex-col gap-2">
        {recent.length === 0 && <EmptyState icon={Receipt} message="No transactions yet." />}
        {groupTransactionsForDisplay(recent)
          .slice(0, 3)
          .map(({ tx, linked }) => (
            <TransactionCard key={tx.id} tx={tx} linked={linked} spaceId={tx.space_id} />
          ))}
      </div>
    </div>
  );
}
