import { describe, expect, it } from "vitest";
import type { TodayAccountDto } from "../../../src/shared/schemas/today";
import { groupStations } from "../../../src/web/features/today/group-stations";
import {
  kpiValues,
  totalsByCurrency,
} from "../../../src/web/features/today/totals";

const account = (overrides: Partial<TodayAccountDto>): TodayAccountDto => ({
  id: "a1",
  name: "Cuenta",
  metaId: "act_1",
  connectionId: "c1",
  businessName: null,
  currency: "USD",
  spendTodayMinor: 0,
  spendYesterdayMinor: 0,
  purchases: 0,
  purchasesYesterday: 0,
  purchaseValueTodayMinor: 0,
  purchaseValueYesterdayMinor: 0,
  roas: null,
  cpaMinor: null,
  ...overrides,
});

describe("totalsByCurrency", () => {
  it("sums accounts of the same currency and keeps currencies apart", () => {
    const totals = totalsByCurrency([
      account({ id: "a1", spendTodayMinor: 100, purchases: 1 }),
      account({ id: "a2", spendTodayMinor: 50, purchases: 2 }),
      account({ id: "a3", currency: "ARS", spendTodayMinor: 999 }),
    ]);

    expect(totals).toHaveLength(2);
    expect(totals[0]).toMatchObject({
      currency: "USD",
      spendTodayMinor: 150,
      purchases: 3,
    });
    expect(totals[1]).toMatchObject({ currency: "ARS", spendTodayMinor: 999 });
  });
});

describe("kpiValues", () => {
  it("derives ROAS and CPA from the summed counters for both days", () => {
    const [total] = totalsByCurrency([
      account({
        spendTodayMinor: 1000,
        purchases: 4,
        purchaseValueTodayMinor: 3000,
        spendYesterdayMinor: 2000,
        purchasesYesterday: 2,
        purchaseValueYesterdayMinor: 2000,
      }),
    ]);

    const values = kpiValues(total!);

    expect(values.roas).toEqual({ current: 3, previous: 1 });
    expect(values.cpaMinor).toEqual({ current: 250, previous: 1000 });
    expect(values.purchases).toEqual({ current: 4, previous: 2 });
  });

  it("returns null ratios when there is no spend or no purchases", () => {
    const [total] = totalsByCurrency([account({})]);
    const values = kpiValues(total!);

    expect(values.roas).toEqual({ current: null, previous: null });
    expect(values.cpaMinor).toEqual({ current: null, previous: null });
  });
});

describe("groupStations", () => {
  it("groups by business, sorts by name and puts accounts without business last", () => {
    const groups = groupStations([
      account({ id: "a1", businessName: null }),
      account({ id: "a2", businessName: "Zeta" }),
      account({ id: "a3", businessName: "Alfa" }),
      account({ id: "a4", businessName: "Zeta" }),
    ]);

    expect(
      groups.map(({ businessName, accounts }) => [
        businessName,
        accounts.map(({ id }) => id),
      ]),
    ).toEqual([
      ["Alfa", ["a3"]],
      ["Zeta", ["a2", "a4"]],
      [null, ["a1"]],
    ]);
  });
});
