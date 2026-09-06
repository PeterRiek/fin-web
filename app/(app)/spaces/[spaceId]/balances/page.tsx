"use client";

import { useParams } from "next/navigation";
import { Scale } from "lucide-react";
import { useSpaceBalances } from "@/lib/hooks/use-spaces";
import { BalanceRow } from "@/components/spaces/balance-row";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function SpaceBalancesPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data: balances, isLoading, error } = useSpaceBalances(spaceId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h2 className="mb-6 text-lg font-semibold text-text">Balances</h2>

      {isLoading && <SkeletonRows count={4} />}
      {error && <p className="text-negative">Could not load balances.</p>}
      {balances && balances.length === 0 && (
        <EmptyState icon={Scale} message="No balances yet." />
      )}

      <div className="flex flex-col gap-2">
        {balances?.map((b) => (
          <BalanceRow key={b.person_id} name={b.name} netBalance={b.net_balance} />
        ))}
      </div>
    </div>
  );
}
