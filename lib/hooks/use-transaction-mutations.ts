"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  createContribution,
  updateContribution,
  deleteContribution,
  addTransactionCategory,
  removeTransactionCategory,
} from "@/lib/api/endpoints/transactions";
import {
  createSimpleTransaction,
  createTransfer as createTransferRequest,
} from "@/lib/api/endpoints/accounts";
import {
  computeExpenseContributions,
  diffContributions,
  type SplitRow,
} from "@/lib/domain/split";

async function syncCategories(
  transactionId: number,
  existingCategoryIds: number[],
  targetCategoryIds: number[]
) {
  const existing = new Set(existingCategoryIds);
  const target = new Set(targetCategoryIds);
  for (const id of targetCategoryIds) {
    if (!existing.has(id)) await addTransactionCategory(transactionId, id);
  }
  for (const id of existingCategoryIds) {
    if (!target.has(id)) await removeTransactionCategory(transactionId, id);
  }
}

function useInvalidateSpaceData(spaceId: number) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "overview"] });
    queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "transactions"] });
    queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "balances"] });
  };
}

export type CreateExpenseInput = {
  spaceId: number;
  title: string;
  amount: number;
  date: string;
  description?: string;
  paidByAccountId: number;
  categoryIds: number[];
  /** Split rows, payer included by default (per DESIGN.md's split editor). */
  split: SplitRow[];
};

export function useCreateExpense(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  return useMutation({
    mutationFn: async (input: CreateExpenseInput) => {
      const tx = await createTransaction({
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: "expense",
        description: input.description || undefined,
      });

      const contributions = computeExpenseContributions({
        totalAmount: input.amount,
        payerAccountId: input.paidByAccountId,
        rows: input.split,
      });
      for (const contribution of contributions) {
        await createContribution(tx.id, {
          transaction_id: tx.id,
          account_id: contribution.account_id,
          real_amount: contribution.real_amount,
          liability_amount: contribution.liability_amount,
        });
      }

      for (const categoryId of input.categoryIds) {
        await addTransactionCategory(tx.id, categoryId);
      }

      return tx;
    },
    onSuccess: invalidate,
  });
}

export type CreateIncomeInput = {
  spaceId: number;
  title: string;
  amount: number;
  date: string;
  description?: string;
  receivedByAccountId: number;
  categoryIds: number[];
};

export function useCreateIncome(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  return useMutation({
    mutationFn: async (input: CreateIncomeInput) => {
      const [firstCategoryId, ...restCategoryIds] = input.categoryIds;
      const tx = await createSimpleTransaction(input.receivedByAccountId, {
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: "income",
        amount: input.amount,
        description: input.description || undefined,
        category_id: firstCategoryId,
      });
      for (const categoryId of restCategoryIds) {
        await addTransactionCategory(tx.id, categoryId);
      }
      return tx;
    },
    onSuccess: invalidate,
  });
}

export type CreateTransferInput = {
  spaceId: number;
  title: string;
  amount: number;
  date: string;
  description?: string;
  fromAccountId: number;
  toAccountId: number;
  affectsBalance: boolean;
  categoryIds: number[];
};

export function useCreateTransfer(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  return useMutation({
    mutationFn: async (input: CreateTransferInput) => {
      const result = await createTransferRequest(input.fromAccountId, {
        space_id: input.spaceId,
        to_account_id: input.toAccountId,
        amount: input.amount,
        date: input.date,
        title: input.title,
        description: input.description || undefined,
        affects_balance: input.affectsBalance,
      });
      // Categories aren't part of TransferCreate — attach to the outgoing
      // (expense) leg, the side the user is describing/categorizing.
      for (const categoryId of input.categoryIds) {
        await addTransactionCategory(result.out_transaction.id, categoryId);
      }
      return result;
    },
    onSuccess: invalidate,
  });
}

export type UpdateExpenseInput = CreateExpenseInput & {
  transactionId: number;
  existingContributions: { account_id: number }[];
  existingCategoryIds: number[];
};

export function useUpdateExpense(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateExpenseInput) => {
      await updateTransaction(input.transactionId, {
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: "expense",
        description: input.description || undefined,
      });

      const target = computeExpenseContributions({
        totalAmount: input.amount,
        payerAccountId: input.paidByAccountId,
        rows: input.split,
      });
      const diff = diffContributions(input.existingContributions, target);
      for (const c of diff.toCreate) {
        await createContribution(input.transactionId, {
          transaction_id: input.transactionId,
          account_id: c.account_id,
          real_amount: c.real_amount,
          liability_amount: c.liability_amount,
        });
      }
      for (const c of diff.toUpdate) {
        await updateContribution(input.transactionId, c.account_id, {
          transaction_id: input.transactionId,
          account_id: c.account_id,
          real_amount: c.real_amount,
          liability_amount: c.liability_amount,
        });
      }
      for (const accountId of diff.toDelete) {
        await deleteContribution(input.transactionId, accountId);
      }

      await syncCategories(
        input.transactionId,
        input.existingCategoryIds,
        input.categoryIds
      );
    },
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export type UpdateIncomeInput = CreateIncomeInput & {
  transactionId: number;
  existingAccountId: number;
  existingCategoryIds: number[];
};

export function useUpdateIncome(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateIncomeInput) => {
      await updateTransaction(input.transactionId, {
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: "income",
        description: input.description || undefined,
      });

      const contribution = {
        account_id: input.receivedByAccountId,
        real_amount: input.amount,
        liability_amount: 0,
      };
      if (input.receivedByAccountId === input.existingAccountId) {
        await updateContribution(input.transactionId, input.receivedByAccountId, {
          transaction_id: input.transactionId,
          ...contribution,
        });
      } else {
        await deleteContribution(input.transactionId, input.existingAccountId);
        await createContribution(input.transactionId, {
          transaction_id: input.transactionId,
          ...contribution,
        });
      }

      await syncCategories(
        input.transactionId,
        input.existingCategoryIds,
        input.categoryIds
      );
    },
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

/**
 * Deleting either leg of a transfer cascades to delete the linked leg too.
 * Doesn't touch the ["transactions", id] detail cache directly — the caller
 * navigates away (closing whatever's still showing it) right after this
 * resolves, and evicting it here instead would race that unmount, forcing an
 * immediate refetch of a row that's now guaranteed to 404.
 */
export function useDeleteTransaction(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  return useMutation({
    mutationFn: (transactionId: number) => deleteTransaction(transactionId),
    onSuccess: invalidate,
  });
}

export type UpdateTransferMetaInput = {
  spaceId: number;
  outTransactionId: number;
  inTransactionId: number;
  outType: "expense" | "income";
  inType: "expense" | "income";
  title: string;
  date: string;
  description?: string;
  categoryIds: number[];
  existingCategoryIds: number[];
};

/**
 * Per DESIGN.md: a transfer's amount/accounts can't be safely re-edited here
 * (it would desync the two linked legs) — only title/description/category,
 * applied to both legs so they stay in sync.
 */
export function useUpdateTransferMeta(spaceId: number) {
  const invalidate = useInvalidateSpaceData(spaceId);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateTransferMetaInput) => {
      await updateTransaction(input.outTransactionId, {
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: input.outType,
        description: input.description || undefined,
      });
      await updateTransaction(input.inTransactionId, {
        space_id: input.spaceId,
        title: input.title,
        date: input.date,
        type: input.inType,
        description: input.description || undefined,
      });
      await syncCategories(
        input.outTransactionId,
        input.existingCategoryIds,
        input.categoryIds
      );
    },
    onSuccess: () => {
      invalidate();
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
