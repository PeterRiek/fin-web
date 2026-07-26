"use client";

import { useParams } from "next/navigation";
import { usePersonSummary, usePersonSpaceBalances } from "@/lib/hooks/use-persons";
import { BalanceRow } from "@/components/spaces/balance-row";
import { currency } from "@/lib/utils/currency";

export default function PersonBalancesPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: summary } = usePersonSummary(personId);
  const { data: spaceBalances, isLoading, error } = usePersonSpaceBalances(personId);

  const isOwed = (summary?.net_balance ?? 0) >= 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h2 className="mb-3 text-base font-semibold text-text">Net balance</h2>
      {summary && (
        <div className="mb-8 rounded-md border border-secondary/40 bg-background p-4">
          <span
            className={`tabular-amount text-2xl font-semibold ${
              isOwed ? "text-positive" : "text-negative"
            }`}
          >
            {isOwed
              ? `is owed ${currency.format(summary.net_balance)}`
              : `owes ${currency.format(Math.abs(summary.net_balance))}`}
          </span>
        </div>
      )}

      <h2 className="mb-3 text-base font-semibold text-text">By space</h2>
      {isLoading && <p className="text-secondary">Loading…</p>}
      {error && <p className="text-negative">Could not load per-space balances.</p>}
      {spaceBalances && spaceBalances.length === 0 && (
        <p className="text-secondary">Not in any shared spaces yet.</p>
      )}
      <div className="flex flex-col gap-2">
        {spaceBalances?.map((row) => (
          <BalanceRow key={row.spaceId} name={row.spaceName} netBalance={row.netBalance} />
        ))}
      </div>
    </div>
  );
}
