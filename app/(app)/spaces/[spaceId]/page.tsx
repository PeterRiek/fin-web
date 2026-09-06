"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus, Receipt, Users } from "lucide-react";
import { useSpaceOverview } from "@/lib/hooks/use-spaces";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { groupTransactionsForDisplay } from "@/lib/domain/transaction";
import { Avatar } from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";
import { StatBox } from "@/components/ui/stat-box";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton, SkeletonRows, SkeletonStatBoxes } from "@/components/ui/skeleton";

export default function SpaceOverviewPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data, isLoading, error } = useSpaceOverview(spaceId);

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
  if (error || !data)
    return <p className="p-6 text-negative">Could not load this space.</p>;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 grid grid-cols-2 gap-3">
        <StatBox value={data.transaction_count} label="transactions" icon={Receipt} />
        <StatBox value={data.persons.length} label="members" icon={Users} />
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-base font-semibold text-text">
          Quick action
        </h2>
        <Link
          href={`/spaces/${spaceId}/transactions/new`}
          className={buttonClasses("primary")}
        >
          <Plus size={18} /> Add transaction
        </Link>
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-base font-semibold text-text">Persons</h2>
        {data.persons.length === 0 ? (
          <EmptyState icon={Users} message="No persons linked yet." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {data.persons.map((person) => (
              <Link
                key={person.id}
                href={`/persons/${person.id}`}
                className="flex items-center gap-2 rounded-pill border border-secondary/40 py-1.5 pl-1.5 pr-3 text-sm font-medium text-text hover:border-accent"
              >
                <Avatar name={person.name} size={22} />
                {person.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <h2 className="mb-3 text-base font-semibold text-text">
        Recent transactions
      </h2>
      <div className="flex flex-col gap-2">
        {data.recent_transactions.length === 0 && (
          <EmptyState icon={Receipt} message="No transactions yet." />
        )}
        {groupTransactionsForDisplay(data.recent_transactions)
          .slice(0, 3)
          .map(({ tx, linked }) => (
            <TransactionCard key={tx.id} tx={tx} linked={linked} spaceId={spaceId} />
          ))}
      </div>
    </div>
  );
}
