import type { TodayAccountDto } from "../../../shared/schemas/today";
import {
  type AccountInsights,
  buildMetricsRows,
  type MetricsContext,
} from "../metrics/aggregate";
import type { AccountView } from "./insights";

const emptyContext = (at: number): MetricsContext => ({
  entities: new Map(),
  productByCampaign: new Map(),
  protectedCampaignIds: new Set(),
  lastScaledAt: new Map(),
  now: at,
});

const totalsOf = (insights: AccountInsights[], at: number) =>
  insights.flatMap((entry) => buildMetricsRows(entry, emptyContext(at)))[0];

export interface AccountBusiness {
  connectionId: string;
  businessName: string | null;
}

export function toTodayAccount(
  { account, today, yesterday }: AccountView,
  { connectionId, businessName }: AccountBusiness,
  at: number,
): TodayAccountDto {
  const current = totalsOf(today, at);
  const previous = totalsOf(yesterday, at);
  return {
    id: account.id,
    name: account.name,
    metaId: account.metaId,
    connectionId,
    businessName,
    currency: account.currency,
    spendTodayMinor: current?.spendMinor ?? 0,
    spendYesterdayMinor: previous?.spendMinor ?? 0,
    purchases: current?.purchases ?? 0,
    purchasesYesterday: previous?.purchases ?? 0,
    purchaseValueTodayMinor: current?.purchaseValueMinor ?? 0,
    purchaseValueYesterdayMinor: previous?.purchaseValueMinor ?? 0,
    roas: current?.roas ?? null,
    cpaMinor: current?.cpaMinor ?? null,
  };
}
