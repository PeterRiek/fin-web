"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useSpaceOverview } from "@/lib/hooks/use-spaces";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { Avatar } from "@/components/ui/avatar";
import { buttonClasses } from "@/components/ui/button";

export default function SpaceOverviewPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data, isLoading, error } = useSpaceOverview(spaceId);

  if (isLoading) return <p className="p-6 text-secondary">Loading…</p>;
  if (error || !data)
    return <p className="p-6 text-negative">Could not load this space.</p>;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="rounded-pill bg-secondary/30 px-3 py-1 text-sm text-text">
          {data.transaction_count} transactions
        </span>
        <span className="rounded-pill bg-secondary/30 px-3 py-1 text-sm text-text">
          {data.persons.length} members
        </span>
        <Link
          href={`/spaces/${spaceId}/transactions/new`}
          className={buttonClasses("primary", "ml-auto")}
        >
          <Plus size={18} /> Add transaction
        </Link>
      </div>

      {data.persons.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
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

      <h2 className="mb-3 text-base font-semibold text-text">
        Recent transactions
      </h2>
      <div className="flex flex-col gap-2">
        {data.recent_transactions.length === 0 && (
          <p className="text-secondary">No transactions yet.</p>
        )}
        {data.recent_transactions.map((tx) => (
          <TransactionCard key={tx.id} tx={tx} spaceId={spaceId} />
        ))}
      </div>
    </div>
  );
}
