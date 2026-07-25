"use client";

import { ArrowLeftRight } from "lucide-react";
import type { TransactionDetailOut } from "@/lib/api/types";
import { transactionAmount, transactionTone, isSplit } from "@/lib/domain/transaction";
import { shareFromContribution } from "@/lib/domain/split";
import { useTransaction } from "@/lib/hooks/use-transactions";
import { Avatar } from "@/components/ui/avatar";

const currency = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

export function TransactionDetailView({ tx }: { tx: TransactionDetailOut }) {
  const isTransfer = tx.linked_transaction_id != null;
  const { data: linkedTx } = useTransaction(tx.linked_transaction_id);
  const amount = transactionAmount(tx);
  const tone = transactionTone(tx);
  const split = isSplit(tx);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-secondary">
          {isTransfer ? "Transfer" : tx.type}
        </p>
        <h2 className="text-xl font-semibold text-text">{tx.title}</h2>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="text-sm text-secondary">
          {new Date(tx.date).toLocaleDateString("de-DE", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
        <span
          className={`tabular-amount inline-flex items-center gap-1.5 text-2xl font-semibold ${
            tone === "neutral"
              ? "text-text/80"
              : tone === "positive"
                ? "text-positive"
                : "text-negative"
          }`}
        >
          {tone === "neutral" && <ArrowLeftRight size={20} />}
          {tone === "positive" ? "+" : tone === "negative" ? "−" : ""}
          {currency.format(amount)}
        </span>
      </div>

      {isTransfer ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5 rounded-md border border-secondary/40 p-3">
            <Avatar name={tx.contributions[0]?.person_name ?? "?"} size={28} />
            <span className="text-sm text-text">
              <span className="font-medium">
                {tx.type === "expense" ? "From" : "To"}:
              </span>{" "}
              {tx.contributions[0]?.person_name}
            </span>
          </div>
          {linkedTx && (
            <div className="flex items-center gap-2.5 rounded-md border border-secondary/40 p-3">
              <Avatar name={linkedTx.contributions[0]?.person_name ?? "?"} size={28} />
              <span className="text-sm text-text">
                <span className="font-medium">
                  {linkedTx.type === "expense" ? "From" : "To"}:
                </span>{" "}
                {linkedTx.contributions[0]?.person_name}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tx.contributions.map((c) => (
            <div
              key={c.account_id}
              className="flex items-center justify-between rounded-md border border-secondary/40 p-3"
            >
              <div className="flex items-center gap-2.5">
                <Avatar name={c.person_name} size={28} />
                <span className="text-sm font-medium text-text">
                  {c.person_name}
                </span>
                {c.real_amount !== 0 && (
                  <span className="rounded-pill bg-secondary/30 px-2 py-0.5 text-xs text-primary">
                    {tx.type === "expense" ? "paid" : "received"}
                  </span>
                )}
              </div>
              {split && (
                <span className="tabular-amount text-sm text-text/70">
                  {currency.format(
                    shareFromContribution(c.liability_amount, c.real_amount !== 0, amount)
                  )}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {tx.categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tx.categories.map((c) => (
            <span
              key={c.id}
              className="rounded-pill bg-secondary/30 px-2.5 py-1 text-xs text-primary"
            >
              {c.name}
            </span>
          ))}
        </div>
      )}

      {tx.description && <p className="text-sm text-text/80">{tx.description}</p>}
    </div>
  );
}
