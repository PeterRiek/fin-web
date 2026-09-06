import type { components } from "./schema";

export type UserOut = components["schemas"]["UserOut"];
export type PersonOut = components["schemas"]["PersonOut"];
export type AccountOut = components["schemas"]["AccountOut"];
export type CategoryOut = components["schemas"]["CategoryOut"];
export type SpaceSummaryOut = components["schemas"]["SpaceSummaryOut"];
export type SpaceOverviewOut = components["schemas"]["SpaceOverviewOut"];
export type PersonBalanceOut = components["schemas"]["PersonBalanceOut"];
export type PersonDebtOut = components["schemas"]["PersonDebtOut"];
export type SettlementOut = components["schemas"]["SettlementOut"];
export type PersonSummaryOut = components["schemas"]["PersonSummaryOut"];
export type TransactionOut = components["schemas"]["TransactionOut"];
export type TransactionDetailOut = components["schemas"]["TransactionDetailOut"];
export type ContributionDetailOut = components["schemas"]["ContributionDetailOut"];
export type TransferOut = components["schemas"]["TransferOut"];
export type AccountBalanceOut = components["schemas"]["AccountBalanceOut"];
export type SpaceInviteOut = components["schemas"]["SpaceInviteOut"];
export type SpaceInviteDetailOut = components["schemas"]["SpaceInviteDetailOut"];
export type SpaceUserOut = components["schemas"]["SpaceUserOut"];

/**
 * The routes below have `content: { "application/json": unknown }` in
 * openapi.json because the backend hasn't set an explicit response_model on
 * them yet, even though FRONTEND_GUIDE.md documents their shape. These types
 * fill that gap so the client stays fully typed; if the backend adds a
 * response_model later, `npm run gen:api` will surface the real schema and
 * these casts can be dropped in favor of the generated ones.
 */

/** GET/PUT /spaces/{id}, POST /spaces */
export type SpaceOut = {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
};

/** POST /spaces/{id}/persons */
export type PersonSpaceOut = {
  person_id: number;
  space_id: number;
};

/** GET/POST/PUT .../contributions (the non-detail shape, no person_name) */
export type ContributionOut = {
  account_id: number;
  transaction_id: number;
  real_amount: number;
  liability_amount: number;
};
