import { describe, expect, it } from "vitest";
import type {
  TodayAccountDto,
  TodayAlertDto,
  TodayResponse,
} from "../../../src/shared/schemas/today";
import { bulletinSummary } from "../../../src/web/features/today/summary";

const account = (
  overrides: Partial<TodayAccountDto> = {},
): TodayAccountDto => ({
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

const alerts = (count: number): TodayAlertDto[] =>
  Array.from({ length: count }, (_, index) => ({
    kind: "token_expiring",
    severity: "warn",
    text: "x",
    objectId: `c${index}`,
  }));

const today = (overrides: Partial<TodayResponse> = {}): TodayResponse => ({
  accounts: [],
  alerts: [],
  proposals: { pendingCount: 0, top: [] },
  launches: [],
  activity: [],
  updatedAt: null,
  stale: false,
  ...overrides,
});

describe("bulletinSummary", () => {
  it("says nothing is pending and there is no spend yet", () => {
    expect(bulletinSummary(today())).toBe(
      "Sin alertas ni recomendaciones pendientes. Todavía no hay gasto hoy.",
    );
  });

  it("counts alerts and proposals with singular and plural forms", () => {
    const summary = bulletinSummary(
      today({
        alerts: alerts(1),
        proposals: { pendingCount: 3, top: [] },
      }),
    );

    expect(summary).toContain("1 alerta y 3 recomendaciones para revisar.");
  });

  it("describes spend direction per currency without mixing them", () => {
    const summary = bulletinSummary(
      today({
        accounts: [
          account({ spendTodayMinor: 110, spendYesterdayMinor: 100 }),
          account({
            id: "a2",
            currency: "ARS",
            spendTodayMinor: 50,
            spendYesterdayMinor: 100,
          }),
        ],
      }),
    );

    expect(summary).toContain(
      "Gasto en USD sube 10 % vs ayer, Gasto en ARS baja 50 % vs ayer.",
    );
  });

  it("flags that yesterday has no spend to compare", () => {
    const summary = bulletinSummary(
      today({ accounts: [account({ spendTodayMinor: 500 })] }),
    );

    expect(summary).toContain("Gasto en USD sin gasto ayer para comparar.");
  });

  it("reports an unchanged spend", () => {
    const summary = bulletinSummary(
      today({
        accounts: [account({ spendTodayMinor: 500, spendYesterdayMinor: 500 })],
      }),
    );

    expect(summary).toContain("Gasto en USD igual que ayer.");
  });
});
