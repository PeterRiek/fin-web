import { rawApi, unwrap } from "../client";
import type { components } from "../schema";
import type { TransactionOut, TransactionDetailOut, ContributionOut, CategoryOut } from "../types";

export type TransactionCreate = components["schemas"]["TransactionCreate"];
export type ContributionCreate = components["schemas"]["ContributionCreate"];

export async function getTransaction(transactionId: number): Promise<TransactionDetailOut> {
  const res = await rawApi.GET("/split/transactions/{transaction_id}", {
    params: { path: { transaction_id: transactionId } },
  });
  return unwrap(res);
}

/** Bare transaction — add contributions separately (used for split expenses). */
export async function createTransaction(body: TransactionCreate): Promise<TransactionOut> {
  const res = await rawApi.POST("/split/transactions", { body });
  return unwrap(res) as TransactionOut;
}

export async function updateTransaction(
  transactionId: number,
  body: TransactionCreate
): Promise<TransactionOut> {
  const res = await rawApi.PUT("/split/transactions/{transaction_id}", {
    params: { path: { transaction_id: transactionId } },
    body,
  });
  return unwrap(res) as TransactionOut;
}

export async function deleteTransaction(transactionId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/transactions/{transaction_id}", {
    params: { path: { transaction_id: transactionId } },
  });
  unwrap(res);
}

export async function createContribution(
  transactionId: number,
  body: ContributionCreate
): Promise<ContributionOut> {
  const res = await rawApi.POST("/split/transactions/{transaction_id}/contributions", {
    params: { path: { transaction_id: transactionId } },
    body,
  });
  return unwrap(res) as ContributionOut;
}

export async function updateContribution(
  transactionId: number,
  accountId: number,
  body: ContributionCreate
): Promise<ContributionOut> {
  const res = await rawApi.PUT(
    "/split/transactions/{transaction_id}/contributions/{account_id}",
    {
      params: { path: { transaction_id: transactionId, account_id: accountId } },
      body,
    }
  );
  return unwrap(res) as ContributionOut;
}

export async function deleteContribution(
  transactionId: number,
  accountId: number
): Promise<void> {
  const res = await rawApi.DELETE(
    "/split/transactions/{transaction_id}/contributions/{account_id}",
    { params: { path: { transaction_id: transactionId, account_id: accountId } } }
  );
  unwrap(res);
}

export async function getTransactionCategories(transactionId: number): Promise<CategoryOut[]> {
  const res = await rawApi.GET("/split/transactions/{transaction_id}/categories", {
    params: { path: { transaction_id: transactionId } },
  });
  return unwrap(res);
}

export async function addTransactionCategory(
  transactionId: number,
  categoryId: number
): Promise<void> {
  const res = await rawApi.POST("/split/transactions/{transaction_id}/categories", {
    params: { path: { transaction_id: transactionId }, query: { category_id: categoryId } },
  });
  unwrap(res);
}

export async function removeTransactionCategory(
  transactionId: number,
  categoryId: number
): Promise<void> {
  const res = await rawApi.DELETE(
    "/split/transactions/{transaction_id}/categories/{category_id}",
    { params: { path: { transaction_id: transactionId, category_id: categoryId } } }
  );
  unwrap(res);
}
