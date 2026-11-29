import { cpaMinor, roas } from "../../../shared/metrics";
import type { ProductSpendDto } from "../../../shared/schemas/metrics";
import { type ProductRollupInput, rollupByProduct } from "./by-product";

export function productSpend(
  rows: readonly ProductRollupInput[],
  productNameById: ReadonlyMap<string, string> = new Map(),
): ProductSpendDto[] {
  return rollupByProduct(rows).map((rollup) => ({
    ...rollup,
    productName:
      rollup.productId === null
        ? null
        : (productNameById.get(rollup.productId) ?? null),
    roas: roas(rollup.purchaseValueMinor, rollup.spendMinor),
    cpaMinor: cpaMinor(rollup.spendMinor, rollup.purchases),
  }));
}
