import { describe, expect, it } from "vitest";
import type { ProductRollupInput } from "../../../src/api/services/metrics/by-product";
import { productSpend } from "../../../src/api/services/metrics/product-spend";

const row = (
  overrides: Partial<ProductRollupInput> = {},
): ProductRollupInput => ({
  productId: "p1",
  currency: "USD",
  spendMinor: 1000,
  purchases: 2,
  purchaseValueMinor: 3000,
  ...overrides,
});

describe("productSpend", () => {
  it("adds name, ROAS and CPA to each rollup", () => {
    expect(productSpend([row()], new Map([["p1", "Zapatillas"]]))).toEqual([
      {
        productId: "p1",
        productName: "Zapatillas",
        currency: "USD",
        spendMinor: 1000,
        purchases: 2,
        purchaseValueMinor: 3000,
        roas: 3,
        cpaMinor: 500,
      },
    ]);
  });

  it("keeps rows without a product in a null bucket with no name", () => {
    expect(productSpend([row({ productId: undefined })])).toEqual([
      expect.objectContaining({ productId: null, productName: null }),
    ]);
  });

  it("never sums currencies and sorts by spend", () => {
    const result = productSpend([
      row({ currency: "ARS", spendMinor: 500 }),
      row({ currency: "USD", spendMinor: 900 }),
      row({ currency: "ARS", spendMinor: 700 }),
    ]);

    expect(
      result.map(({ currency, spendMinor }) => [currency, spendMinor]),
    ).toEqual([
      ["ARS", 1200],
      ["USD", 900],
    ]);
  });

  it("gives null CPA without purchases and null ROAS without spend", () => {
    expect(
      productSpend([
        row({ spendMinor: 0, purchases: 0, purchaseValueMinor: 0 }),
      ]),
    ).toEqual([expect.objectContaining({ roas: null, cpaMinor: null })]);
  });

  it("names a product only when the name is known", () => {
    expect(productSpend([row({ productId: "p9" })])[0]?.productName).toBeNull();
  });
});
