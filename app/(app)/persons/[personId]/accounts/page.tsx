"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Plus, Landmark } from "lucide-react";
import { usePersonAccounts } from "@/lib/hooks/use-persons";
import { useAccountBalance } from "@/lib/hooks/use-accounts";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";
import { currency } from "@/lib/utils/currency";

function AccountRow({ accountId, name }: { accountId: number; name: string }) {
  const { data: balance } = useAccountBalance(accountId);
  return (
    <div className="flex items-center justify-between rounded-md border border-secondary/40 bg-background p-3.5">
      <span className="text-[15px] font-medium text-text">{name}</span>
      {balance && (
        <span
          className={`tabular-amount text-[15px] font-semibold ${
            balance.balance >= 0 ? "text-positive" : "text-negative"
          }`}
        >
          {currency.format(balance.balance)}
        </span>
      )}
    </div>
  );
}

export default function PersonAccountsPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: accounts, isLoading, error } = usePersonAccounts(personId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div className="pt-6">
        <h2 className="mb-6 text-lg font-semibold text-text">Accounts</h2>

        {isLoading && <SkeletonRows count={3} avatar={false} />}
        {error && <p className="text-negative">Could not load accounts.</p>}
        {accounts && accounts.length === 0 && (
          <EmptyState icon={Landmark} message="No accounts yet." />
        )}

        <div className="flex flex-col gap-2 pb-6">
          {accounts?.map((account) => (
            <AccountRow key={account.id} accountId={account.id} name={account.name} />
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-center py-3">
        <Link
          href={`/persons/${personId}/accounts/new`}
          className={buttonClasses("primary")}
        >
          <Plus size={18} /> Add account
        </Link>
      </div>
    </div>
  );
}
