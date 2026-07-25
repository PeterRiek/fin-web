import type { ContributionDetailOut, TransactionDetailOut } from "@/lib/api/types";

/** Total amount moved, derived per DESIGN.md's Transaction card spec. */
export function transactionAmount(tx: Pick<TransactionDetailOut, "contributions">): number {
  return Math.abs(tx.contributions.reduce((sum, c) => sum + c.real_amount, 0));
}

export type TransactionTone = "positive" | "negative" | "neutral";

/** A transfer leg (linked_transaction_id set) is always neutral, regardless of its type. */
export function transactionTone(tx: TransactionDetailOut): TransactionTone {
  if (tx.linked_transaction_id != null) return "neutral";
  const net = tx.contributions.reduce((sum, c) => sum + c.real_amount, 0);
  if (net > 0) return "positive";
  if (net < 0) return "negative";
  return "neutral";
}

/** The account(s) that actually paid/received cash on this transaction. */
export function payerContributions(tx: TransactionDetailOut): ContributionDetailOut[] {
  return tx.contributions.filter((c) => c.real_amount !== 0);
}

export function isSplit(tx: Pick<TransactionDetailOut, "contributions">): boolean {
  return tx.contributions.length > 1;
}
