import { describe, expect, it } from "vitest";
import {
  buildPnl,
  type PnlInput,
} from "../../../src/api/services/accounting/pnl";

const input = (overrides: Partial<PnlInput> = {}): PnlInput => ({
  rollups: [],
  spendByCurrency: new Map(),
  productCosts: new Map(),
  commissionBps: 0,
  fixedCosts: [],
  days: 30,
  ...overrides,
});

const rollup = (
  overrides: Partial<PnlInput["rollups"][number]> = {},
): PnlInput["rollups"][number] => ({
  productId: "p1",
  currency: "ARS",
  spendMinor: 1000,
  purchases: 2,
  purchaseValueMinor: 10_000,
  ...overrides,
});

describe("buildPnl", () => {
  it("computes every line item for one currency", () => {
    const [line] = buildPnl(
      input({
        rollups: [rollup()],
        spendByCurrency: new Map([["ARS", 1000]]),
        productCosts: new Map([["p1", { costMinor: 1500, currency: "ARS" }]]),
        commissionBps: 500,
        fixedCosts: [{ label: "Hosting", amountMinor: 3000, currency: "ARS" }],
        days: 30,
      }),
    );

    expect(line).toEqual({
      currency: "ARS",
      revenueMinor: 10_000,
      spendMinor: 1000,
      productCostMinor: 3000,
      commissionMinor: 500,
      fixedCostsMinor: 3000,
      profitMinor: 2500,
      margin: 0.25,
      purchases: 2,
      purchasesWithoutCost: 0,
      ticketMinor: 5000,
      roas: 10,
    });
  });

  it("never mixes currencies and sorts the lines by currency", () => {
    const lines = buildPnl(
      input({
        rollups: [
          rollup({ productId: null, currency: "USD", purchaseValueMinor: 700 }),
          rollup({ productId: null, currency: "ARS" }),
        ],
        spendByCurrency: new Map([
          ["USD", 100],
          ["ARS", 1000],
        ]),
      }),
    );

    expect(
      lines.map(({ currency, revenueMinor, spendMinor }) => [
        currency,
        revenueMinor,
        spendMinor,
      ]),
    ).toEqual([
      ["ARS", 10_000, 1000],
      ["USD", 700, 100],
    ]);
  });

  it("counts purchases without product, cost or matching currency as without cost", () => {
    const [line] = buildPnl(
      input({
        rollups: [
          rollup({ productId: null, purchases: 1 }),
          rollup({ productId: "p1", purchases: 2 }),
          rollup({ productId: "p2", purchases: 4 }),
          rollup({ productId: "p3", purchases: 8 }),
          rollup({ productId: "gone", purchases: 16 }),
        ],
        productCosts: new Map([
          ["p1", { costMinor: 100, currency: "USD" }],
          ["p2", { costMinor: null, currency: "ARS" }],
          ["p3", { costMinor: 10, currency: "ARS" }],
        ]),
      }),
    );

    expect(line!.purchasesWithoutCost).toBe(1 + 2 + 4 + 16);
    expect(line!.productCostMinor).toBe(80);
  });

  it("still returns a line for a currency that only has fixed costs", () => {
    const lines = buildPnl(
      input({
        fixedCosts: [{ label: "Contador", amountMinor: 9000, currency: "USD" }],
        days: 10,
      }),
    );

    expect(lines).toEqual([
      expect.objectContaining({
        currency: "USD",
        revenueMinor: 0,
        fixedCostsMinor: 3000,
        profitMinor: -3000,
        margin: null,
        ticketMinor: null,
        roas: null,
      }),
    ]);
  });

  it("prorates only fixed costs of the line currency", () => {
    const lines = buildPnl(
      input({
        rollups: [rollup()],
        fixedCosts: [
          { label: "A", amountMinor: 3000, currency: "ARS" },
          { label: "B", amountMinor: 999, currency: "USD" },
        ],
        days: 7,
      }),
    );

    expect(
      lines.find(({ currency }) => currency === "ARS")?.fixedCostsMinor,
    ).toBe(700);
  });

  it("gives a null margin when revenue is zero", () => {
    const [line] = buildPnl(
      input({
        rollups: [rollup({ purchases: 0, purchaseValueMinor: 0 })],
        spendByCurrency: new Map([["ARS", 500]]),
      }),
    );

    expect(line!.margin).toBeNull();
    expect(line!.profitMinor).toBe(-500);
  });

  it("rounds commission, fixed costs and ticket to whole minor units", () => {
    const [line] = buildPnl(
      input({
        rollups: [rollup({ purchases: 3, purchaseValueMinor: 1001 })],
        commissionBps: 333,
        fixedCosts: [{ label: "A", amountMinor: 100, currency: "ARS" }],
        days: 1,
      }),
    );

    expect(line!.commissionMinor).toBe(33);
    expect(line!.fixedCostsMinor).toBe(3);
    expect(line!.ticketMinor).toBe(334);
  });
});
