import { z } from "zod";
import { currencySchema } from "./common";
import { failedAccountSchema, rangeShape, resolveRange } from "./metrics";

export const COMMISSION_BPS_MAX = 10_000;
export const FIXED_COSTS_MAX = 20;
export const FIXED_COST_LABEL_MAX = 60;
export const PRORATION_DAYS = 30;

const FIXED_COST_AMOUNT_MAX_MINOR = 1_000_000_000_000;

export const fixedCostSchema = z.object({
  label: z.string().trim().min(1).max(FIXED_COST_LABEL_MAX),
  amountMinor: z.int().min(0).max(FIXED_COST_AMOUNT_MAX_MINOR),
  currency: currencySchema,
});
export type FixedCost = z.infer<typeof fixedCostSchema>;

export const accountingSettingsSchema = z.object({
  commissionBps: z.int().min(0).max(COMMISSION_BPS_MAX),
  fixedCosts: z.array(fixedCostSchema).max(FIXED_COSTS_MAX),
});
export type AccountingSettings = z.infer<typeof accountingSettingsSchema>;

export const updateAccountingSettingsRequestSchema = accountingSettingsSchema;

export const accountingSettingsResponseSchema = accountingSettingsSchema.extend(
  { updatedAt: z.iso.datetime().nullable() },
);
export type AccountingSettingsDto = z.infer<
  typeof accountingSettingsResponseSchema
>;

export const accountingQuerySchema = z
  .object(rangeShape)
  .transform(resolveRange);
export type AccountingQuery = z.infer<typeof accountingQuerySchema>;

export const accountingLineSchema = z.object({
  currency: currencySchema,
  revenueMinor: z.int(),
  spendMinor: z.int(),
  productCostMinor: z.int(),
  commissionMinor: z.int(),
  fixedCostsMinor: z.int(),
  profitMinor: z.int(),
  margin: z.number().nullable(),
  purchases: z.int(),
  purchasesWithoutCost: z.int(),
  ticketMinor: z.int().nullable(),
  roas: z.number().nullable(),
});
export type AccountingLineDto = z.infer<typeof accountingLineSchema>;

export const accountingResponseSchema = z.object({
  lines: z.array(accountingLineSchema),
  days: z.int().min(1),
  updatedAt: z.iso.datetime().nullable(),
  stale: z.boolean(),
  failedAccounts: z.array(failedAccountSchema),
});
export type AccountingResponse = z.infer<typeof accountingResponseSchema>;
