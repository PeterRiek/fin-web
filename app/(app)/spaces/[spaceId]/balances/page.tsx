"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Scale } from "lucide-react";
import {
  useSpaceBalances,
  useSpacePersons,
  useSpacePersonSettlement,
} from "@/lib/hooks/use-spaces";
import { BalanceRow } from "@/components/spaces/balance-row";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function SpaceBalancesPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const [personId, setPersonId] = useState<number | null>(null);

  const { data: persons } = useSpacePersons(spaceId);
  const { data: balances, isLoading, error } = useSpaceBalances(spaceId);
  const {
    data: settlement,
    isLoading: isSettlementLoading,
    error: settlementError,
  } = useSpacePersonSettlement(spaceId, personId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-text">Balances</h2>
        <Select
          value={personId ?? ""}
          onChange={(e) => setPersonId(e.target.value ? Number(e.target.value) : null)}
          className="w-auto min-w-[10rem]"
          aria-label="View balances as"
        >
          <option value="">Overall</option>
          {persons?.map((p) => (
            <option key={p.id} value={p.id}>
              View as {p.name}
            </option>
          ))}
        </Select>
      </div>

      {personId === null && (
        <>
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
        </>
      )}

      {personId !== null && (
        <>
          {isSettlementLoading && <SkeletonRows count={4} />}
          {settlementError && <p className="text-negative">Could not load settlement.</p>}

          {settlement && (
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="mb-3 text-sm font-semibold text-secondary">Owed to you</h3>
                {settlement.owed_to_you.length === 0 ? (
                  <EmptyState icon={Scale} message="No one owes you anything here." />
                ) : (
                  <div className="flex flex-col gap-2">
                    {settlement.owed_to_you.map((d) => (
                      <BalanceRow key={d.person_id} name={d.name} netBalance={-d.amount} />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-secondary">You owe</h3>
                {settlement.you_owe.length === 0 ? (
                  <EmptyState icon={Scale} message="You don't owe anyone here." />
                ) : (
                  <div className="flex flex-col gap-2">
                    {settlement.you_owe.map((d) => (
                      <BalanceRow key={d.person_id} name={d.name} netBalance={d.amount} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
