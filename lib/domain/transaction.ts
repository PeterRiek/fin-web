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

export type TransactionTypeFilter = "all" | "expense" | "income" | "transfer";
export type TransactionSortKey =
  | "date_desc"
  | "date_asc"
  | "amount_desc"
  | "amount_asc";

export const TRANSACTION_SORT_OPTIONS: { value: TransactionSortKey; label: string }[] = [
  { value: "date_desc", label: "Newest first" },
  { value: "date_asc", label: "Oldest first" },
  { value: "amount_desc", label: "Amount: high to low" },
  { value: "amount_asc", label: "Amount: low to high" },
];

export type TransactionFilters = {
  search: string;
  type: TransactionTypeFilter;
  category: string | null;
  sort: TransactionSortKey;
};

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  search: "",
  type: "all",
  category: null,
  sort: "date_desc",
};

/** Every category name appearing on any transaction in the list, for building a filter dropdown. */
export function collectCategoryNames(items: TransactionListItem[]): string[] {
  const names = new Set<string>();
  for (const { tx, linked } of items) {
    for (const c of tx.categories) names.add(c.name);
    if (linked) for (const c of linked.categories) names.add(c.name);
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}

function matchesSearch(item: TransactionListItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const { tx, linked } = item;
  return (
    tx.title.toLowerCase().includes(q) ||
    (tx.description?.toLowerCase().includes(q) ?? false) ||
    (linked?.title.toLowerCase().includes(q) ?? false) ||
    tx.categories.some((c) => c.name.toLowerCase().includes(q)) ||
    tx.contributions.some((c) => c.person_name.toLowerCase().includes(q)) ||
    (linked?.contributions.some((c) => c.person_name.toLowerCase().includes(q)) ?? false)
  );
}

function matchesType(item: TransactionListItem, type: TransactionTypeFilter): boolean {
  if (type === "all") return true;
  if (type === "transfer") return item.tx.linked_transaction_id != null;
  return item.tx.linked_transaction_id == null && item.tx.type === type;
}

function matchesCategory(item: TransactionListItem, category: string | null): boolean {
  if (!category) return true;
  return item.tx.categories.some((c) => c.name === category);
}

/** Applies search/type/category filters, then the chosen sort, to a grouped display list. */
export function applyTransactionFilters(
  items: TransactionListItem[],
  filters: TransactionFilters
): TransactionListItem[] {
  const filtered = items.filter(
    (item) =>
      matchesSearch(item, filters.search) &&
      matchesType(item, filters.type) &&
      matchesCategory(item, filters.category)
  );
  filtered.sort((a, b) => {
    switch (filters.sort) {
      case "date_asc":
        return a.tx.date.localeCompare(b.tx.date);
      case "date_desc":
        return b.tx.date.localeCompare(a.tx.date);
      case "amount_asc":
        return transactionAmount(a.tx) - transactionAmount(b.tx);
      case "amount_desc":
        return transactionAmount(b.tx) - transactionAmount(a.tx);
    }
  });
  return filtered;
}
