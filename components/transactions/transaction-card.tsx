import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import type { TransactionDetailOut } from "@/lib/api/types";
import {
  transactionAmount,
  transactionTone,
  payerContributions,
  isSplit,
} from "@/lib/domain/transaction";
import { Avatar, AvatarStack } from "@/components/ui/avatar";

const currency = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

/** Per DESIGN.md's Transaction card spec — identical across every list it appears in. */
export function TransactionCard({
  tx,
  spaceId,
}: {
  tx: TransactionDetailOut;
  spaceId: number;
}) {
  const amount = transactionAmount(tx);
  const tone = transactionTone(tx);
  const payers = payerContributions(tx);
  const primaryPayer =
    payers[0]?.person_name ?? tx.contributions[0]?.person_name ?? "?";
  const split = isSplit(tx);
  const category = tx.categories[0]?.name;
  const extraCategories = tx.categories.length - 1;

  return (
    <Link
      href={`/spaces/${spaceId}/transactions/${tx.id}`}
      className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-3.5 transition-colors hover:border-accent"
    >
      {split ? (
        <AvatarStack names={tx.contributions.map((c) => c.person_name)} />
      ) : (
        <Avatar name={primaryPayer} size={32} />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-text">
          {tx.title}
        </p>
        <div className="flex items-center gap-1.5 text-sm text-secondary">
          {category && (
            <span className="rounded-pill bg-secondary/30 px-2 py-0.5 text-xs text-primary">
              {category}
              {extraCategories > 0 && ` +${extraCategories}`}
            </span>
          )}
          <span>
            {new Date(tx.date).toLocaleDateString("de-DE", {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
      </div>
      <div className="tabular-amount shrink-0 text-right text-[15px] font-semibold">
        {tone === "neutral" ? (
          <span className="inline-flex items-center gap-1 text-text/70">
            <ArrowLeftRight size={14} /> {currency.format(amount)}
          </span>
        ) : (
          <span className={tone === "positive" ? "text-positive" : "text-negative"}>
            {tone === "positive" ? "+" : "−"}
            {currency.format(amount)}
          </span>
        )}
      </div>
    </Link>
  );
}
