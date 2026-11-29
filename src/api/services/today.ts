import {
  type TodayResponse,
  TODAY_ACTIVITY_LIMIT,
  TODAY_LAST_LAUNCHES,
  TODAY_TOP_PROPOSALS,
} from "../../shared/schemas/today";
import type { Env } from "../env";
import { now, toIsoOrNull } from "../lib/time";
import { selectTodayRows } from "../repositories/today";
import type { Scope } from "../repositories/scope";
import { toAuditEntryDto } from "./audit";
import { toLaunchListItem } from "./launch/launch-dto";
import { toPilotProposalDto } from "./pilot/dto";
import { type AccountBusiness, toTodayAccount } from "./today/accounts";
import { buildAlerts } from "./today/alerts";
import { loadTodayInsights } from "./today/insights";

const DAY_MS = 24 * 60 * 60 * 1000;
const TOKEN_WARNING_MS = 7 * DAY_MS;
const LAUNCH_ERRORS_WINDOW_MS = 7 * DAY_MS;

const NO_BUSINESS: AccountBusiness = { connectionId: "", businessName: null };

export async function getToday(
  env: Env,
  scope: Scope,
  at: number = now(),
): Promise<TodayResponse> {
  const [insights, rows] = await Promise.all([
    loadTodayInsights(env, scope, at),
    selectTodayRows(env.DB, scope, {
      tokenExpiresBefore: at + TOKEN_WARNING_MS,
      launchErrorsSince: at - LAUNCH_ERRORS_WINDOW_MS,
    }),
  ]);
  const businessOf = new Map(
    rows.businesses.map(({ assetId, ...business }) => [assetId, business]),
  );
  return {
    accounts: insights.views.map((view) =>
      toTodayAccount(view, businessOf.get(view.account.id) ?? NO_BUSINESS, at),
    ),
    alerts: buildAlerts(rows, insights.views, at),
    proposals: {
      pendingCount: rows.pending.length,
      top: rows.pending.slice(0, TODAY_TOP_PROPOSALS).map(toPilotProposalDto),
    },
    launches: rows.recentLaunches
      .slice(0, TODAY_LAST_LAUNCHES)
      .map(toLaunchListItem),
    activity: rows.activity.slice(0, TODAY_ACTIVITY_LIMIT).map(toAuditEntryDto),
    updatedAt: toIsoOrNull(insights.updatedAt),
    stale: insights.stale,
  };
}
