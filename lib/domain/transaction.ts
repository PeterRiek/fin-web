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

export type TransactionListItem = {
  tx: TransactionDetailOut;
  /** The other leg of a transfer pair, when tx.linked_transaction_id is set and present in the same list. */
  linked?: TransactionDetailOut;
};

/**
 * A transfer is stored as two linked transaction rows (one per side). Lists
 * that show both legs of a space would otherwise show the same transfer
 * twice — this collapses each pair into a single display item, with the
 * expense (outgoing) leg as the primary `tx` so its categories/title win.
 */
export function groupTransactionsForDisplay(
  transactions: TransactionDetailOut[]
): TransactionListItem[] {
  const byId = new Map(transactions.map((t) => [t.id, t]));
  const seen = new Set<number>();
  const items: TransactionListItem[] = [];
  for (const tx of transactions) {
    if (seen.has(tx.id)) continue;
    seen.add(tx.id);
    const other =
      tx.linked_transaction_id != null ? byId.get(tx.linked_transaction_id) : undefined;
    if (other) {
      seen.add(other.id);
      const [primary, secondary] = tx.type === "expense" ? [tx, other] : [other, tx];
      items.push({ tx: primary, linked: secondary });
    } else {
      items.push({ tx });
    }
  }
  return items;
}
