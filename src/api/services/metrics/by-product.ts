import type { z } from "zod";
import type { currencySchema } from "../../../shared/schemas/common";
import type { MetricsRowDto } from "../../../shared/schemas/metrics";

type Currency = z.infer<typeof currencySchema>;

export type ProductRollupInput = Pick<
  MetricsRowDto,
  "productId" | "currency" | "spendMinor" | "purchases" | "purchaseValueMinor"
>;

export interface ProductRollup {
  productId: string | null;
  currency: Currency;
  spendMinor: number;
  purchases: number;
  purchaseValueMinor: number;
}

const compareNullsLast = (left: string | null, right: string | null) => {
  if (left === right) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  return left < right ? -1 : 1;
};

export function rollupByProduct(
  rows: readonly ProductRollupInput[],
): ProductRollup[] {
  const buckets = new Map<string, ProductRollup>();
  for (const row of rows) {
    const productId = row.productId ?? null;
    const key = JSON.stringify([productId, row.currency]);
    const bucket = buckets.get(key) ?? {
      productId,
      currency: row.currency,
      spendMinor: 0,
      purchases: 0,
      purchaseValueMinor: 0,
    };
    bucket.spendMinor += row.spendMinor;
    bucket.purchases += row.purchases;
    bucket.purchaseValueMinor += row.purchaseValueMinor;
    buckets.set(key, bucket);
  }
  return [...buckets.values()].sort(
    (left, right) =>
      right.spendMinor - left.spendMinor ||
      compareNullsLast(left.productId, right.productId) ||
      compareNullsLast(left.currency, right.currency),
  );
}
