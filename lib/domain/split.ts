export type SplitRow = {
  accountId: number;
  /** This row's share of the total expense/income. */
  amount: number;
};

export type ComputedContribution = {
  account_id: number;
  real_amount: number;
  liability_amount: number;
};

/**
 * Per DESIGN.md's split editor spec: for the paid-by account,
 * `real_amount = -total` (full cash out); every other participant's
 * `real_amount = 0`. Every row's `liability_amount = paid_i - share_i`,
 * where `paid_i` is `total` for the payer's account and `0` otherwise, and
 * `share_i` is that row's entered amount (`0` if the payer isn't in the
 * split list — e.g. they paid for others only).
 */
export function computeExpenseContributions({
  totalAmount,
  payerAccountId,
  rows,
}: {
  totalAmount: number;
  payerAccountId: number;
  rows: SplitRow[];
}): ComputedContribution[] {
  const shareByAccount = new Map<number, number>();
  for (const row of rows) {
    shareByAccount.set(
      row.accountId,
      (shareByAccount.get(row.accountId) ?? 0) + row.amount
    );
  }
  if (!shareByAccount.has(payerAccountId)) {
    shareByAccount.set(payerAccountId, 0);
  }

  return [...shareByAccount.entries()].map(([accountId, share]) => {
    const isPayer = accountId === payerAccountId;
    return {
      account_id: accountId,
      real_amount: isPayer ? -totalAmount : 0,
      liability_amount: (isPayer ? totalAmount : 0) - share,
    };
  });
}

export function remainingToAllocate(
  totalAmount: number,
  rows: { amount: number }[]
): number {
  const allocated = rows.reduce((sum, row) => sum + (row.amount || 0), 0);
  return Math.round((totalAmount - allocated) * 100) / 100;
}

/** Inverse of computeExpenseContributions's per-row math: share_i = paid_i - liability_i. */
export function shareFromContribution(
  liabilityAmount: number,
  isPayer: boolean,
  totalAmount: number
): number {
  const paid = isPayer ? totalAmount : 0;
  return Math.round((paid - liabilityAmount) * 100) / 100;
}

export type ContributionDiff = {
  toCreate: ComputedContribution[];
  toUpdate: ComputedContribution[];
  toDelete: number[];
};

/** Reconciles a transaction's existing contributions against a freshly computed target set. */
export function diffContributions(
  existing: { account_id: number }[],
  target: ComputedContribution[]
): ContributionDiff {
  const existingIds = new Set(existing.map((c) => c.account_id));
  const targetIds = new Set(target.map((c) => c.account_id));

  return {
    toCreate: target.filter((c) => !existingIds.has(c.account_id)),
    toUpdate: target.filter((c) => existingIds.has(c.account_id)),
    toDelete: existing
      .map((c) => c.account_id)
      .filter((id) => !targetIds.has(id)),
  };
}
