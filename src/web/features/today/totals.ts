import { cpaMinor, roas } from "../../../shared/metrics";
import type { TodayAccountDto } from "../../../shared/schemas/today";

export type CurrencyTotal = {
  currency: string;
  spendTodayMinor: number;
  spendYesterdayMinor: number;
  purchases: number;
  purchasesYesterday: number;
  purchaseValueTodayMinor: number;
  purchaseValueYesterdayMinor: number;
};

export const KPI_METRICS = [
  "spendMinor",
  "purchases",
  "roas",
  "cpaMinor",
] as const;
export type KpiMetric = (typeof KPI_METRICS)[number];
export type KpiValue = { current: number | null; previous: number | null };

const emptyTotal = (currency: string): CurrencyTotal => ({
  currency,
  spendTodayMinor: 0,
  spendYesterdayMinor: 0,
  purchases: 0,
  purchasesYesterday: 0,
  purchaseValueTodayMinor: 0,
  purchaseValueYesterdayMinor: 0,
});

export function totalsByCurrency(accounts: TodayAccountDto[]): CurrencyTotal[] {
  const totals = new Map<string, CurrencyTotal>();
  for (const account of accounts) {
    const total = totals.get(account.currency) ?? emptyTotal(account.currency);
    total.spendTodayMinor += account.spendTodayMinor;
    total.spendYesterdayMinor += account.spendYesterdayMinor;
    total.purchases += account.purchases;
    total.purchasesYesterday += account.purchasesYesterday;
    total.purchaseValueTodayMinor += account.purchaseValueTodayMinor;
    total.purchaseValueYesterdayMinor += account.purchaseValueYesterdayMinor;
    totals.set(account.currency, total);
  }
  return [...totals.values()];
}

export const hasSpend = (total: CurrencyTotal) =>
  total.spendTodayMinor > 0 || total.spendYesterdayMinor > 0;

export const kpiValues = (
  total: CurrencyTotal,
): Record<KpiMetric, KpiValue> => ({
  spendMinor: {
    current: total.spendTodayMinor,
    previous: total.spendYesterdayMinor,
  },
  purchases: { current: total.purchases, previous: total.purchasesYesterday },
  roas: {
    current: roas(total.purchaseValueTodayMinor, total.spendTodayMinor),
    previous: roas(
      total.purchaseValueYesterdayMinor,
      total.spendYesterdayMinor,
    ),
  },
  cpaMinor: {
    current: cpaMinor(total.spendTodayMinor, total.purchases),
    previous: cpaMinor(total.spendYesterdayMinor, total.purchasesYesterday),
  },
});
