import { rawApi, unwrap } from "../client";
import type { components } from "../schema";
import type { TransactionDetailOut, TransferOut, AccountBalanceOut, AccountOut } from "../types";

export type SimpleTransactionCreate = components["schemas"]["SimpleTransactionCreate"];
export type TransferCreate = components["schemas"]["TransferCreate"];
export type AccountCreate = components["schemas"]["AccountCreate"];

export async function createAccount(body: AccountCreate): Promise<AccountOut> {
  const res = await rawApi.POST("/split/accounts", { body });
  return unwrap(res) as AccountOut;
}

export async function getAccountBalance(accountId: number): Promise<AccountBalanceOut> {
  const res = await rawApi.GET("/split/accounts/{account_id}/balance", {
    params: { path: { account_id: accountId } },
  });
  return unwrap(res);
}

/** One-call solo income/expense — creates the transaction, its one contribution, and category link. */
export async function createSimpleTransaction(
  accountId: number,
  body: SimpleTransactionCreate
): Promise<TransactionDetailOut> {
  const res = await rawApi.POST("/split/accounts/{account_id}/transactions", {
    params: { path: { account_id: accountId } },
    body,
  });
  return unwrap(res);
}

/** Two linked transactions (expense leg + income leg). `accountId` is the source ("From"). */
export async function createTransfer(
  accountId: number,
  body: TransferCreate
): Promise<TransferOut> {
  const res = await rawApi.POST("/split/accounts/{account_id}/transfers", {
    params: { path: { account_id: accountId } },
    body,
  });
  return unwrap(res);
}
