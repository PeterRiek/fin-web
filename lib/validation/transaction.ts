import { z } from "zod";

/**
 * Shared by all three transaction forms. Person/account/split/category
 * selections are managed as plain component state rather than RHF fields
 * (they involve async-loaded options and cross-field auto-sync that doesn't
 * fit a single static schema), and are validated manually before submit.
 */
export const transactionBasicsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z
    .number({ error: "Amount is required" })
    .positive("Amount must be greater than 0"),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
});
export type TransactionBasicsValues = z.infer<typeof transactionBasicsSchema>;

/** A transfer's amount/accounts aren't re-editable (see DESIGN.md) — only this. */
export const transferMetaSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
});
export type TransferMetaValues = z.infer<typeof transferMetaSchema>;
