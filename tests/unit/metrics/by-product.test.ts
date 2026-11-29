import { describe, expect, it } from "vitest";
import {
  type ProductRollupInput,
  rollupByProduct,
} from "../../../src/api/services/metrics/by-product";

const row = (
  overrides: Partial<ProductRollupInput> = {},
): ProductRollupInput => ({
  productId: "p1",
  currency: "USD",
  spendMinor: 1000,
  purchases: 1,
  purchaseValueMinor: 3000,
  ...overrides,
});

describe("rollupByProduct", () => {
  it("sums rows of the same product and currency", () => {
    expect(
      rollupByProduct([
        row(),
        row({ spendMinor: 500, purchases: 2, purchaseValueMinor: 1000 }),
      ]),
    ).toEqual([
      {
        productId: "p1",
        currency: "USD",
        spendMinor: 1500,
        purchases: 3,
        purchaseValueMinor: 4000,
      },
    ]);
  });

  it("never sums different currencies together", () => {
    const rollups = rollupByProduct([
      row({ currency: "USD" }),
      row({ currency: "ARS", spendMinor: 5000 }),
    ]);

    expect(
      rollups.map(({ currency, spendMinor }) => [currency, spendMinor]),
    ).toEqual([
      ["ARS", 5000],
      ["USD", 1000],
    ]);
  });

  it("groups rows without a product in the null bucket", () => {
    const rollups = rollupByProduct([
      row({ productId: undefined, spendMinor: 200 }),
      row({ productId: undefined, spendMinor: 300 }),
      row({ productId: "p1", spendMinor: 100 }),
    ]);

    expect(rollups).toHaveLength(2);
    expect(rollups[0]).toMatchObject({ productId: null, spendMinor: 500 });
    expect(rollups[1]).toMatchObject({ productId: "p1", spendMinor: 100 });
  });

  it("sorts by spend descending and then by product id", () => {
    const rollups = rollupByProduct([
      row({ productId: "b", spendMinor: 100 }),
      row({ productId: "a", spendMinor: 100 }),
      row({ productId: "c", spendMinor: 900 }),
    ]);

    expect(rollups.map(({ productId }) => productId)).toEqual(["c", "a", "b"]);
  });

  it("returns an empty list for no rows", () => {
    expect(rollupByProduct([])).toEqual([]);
  });
});
