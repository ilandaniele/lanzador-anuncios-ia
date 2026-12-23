import {
  dayNumber,
  type InsightRange,
  resolveWindow,
} from "../../../shared/insight-range";
import {
  type AccountingResponse,
  type AccountingSettings,
  type AccountingSettingsDto,
} from "../../../shared/schemas/accounting";
import type { Env } from "../../env";
import { unprocessable } from "../../lib/errors";
import { now, toIsoOrNull } from "../../lib/time";
import {
  findAccountingInputs,
  findAccountingSettings,
  upsertAccountingSettings,
} from "../../repositories/accounting";
import type { Scope } from "../../repositories/scope";
import { manualAuditEntry } from "../audit-entry";
import { rollupByProduct } from "../metrics/by-product";
import { computeMetrics } from "../metrics/metrics";
import { buildPnl } from "./pnl";

const DEFAULT_TIMEZONE = "America/Argentina/Buenos_Aires";

const toSettingsDto = (
  settings: (AccountingSettings & { updatedAt: number }) | null,
): AccountingSettingsDto => ({
  commissionBps: settings?.commissionBps ?? 0,
  fixedCosts: settings?.fixedCosts ?? [],
  updatedAt: toIsoOrNull(settings?.updatedAt ?? null),
});

function daysIn(range: InsightRange, timezone: string, at: number): number {
  try {
    const { since, until } = resolveWindow(range, timezone, new Date(at));
    return dayNumber(until) - dayNumber(since) + 1;
  } catch (error) {
    if (error instanceof RangeError) throw unprocessable("RANGE_INVALID");
    throw error;
  }
}

export async function getAccounting(
  env: Env,
  scope: Scope,
  { range }: { range: InsightRange },
  at: number = now(),
): Promise<AccountingResponse> {
  const { rows, totals, updatedAt, stale, failedAccounts } =
    await computeMetrics(env, scope, { range, level: "campaign" }, at);
  const rollups = rollupByProduct(rows);
  const productIds = [
    ...new Set(rollups.flatMap(({ productId }) => productId ?? [])),
  ];
  const inputs = await findAccountingInputs(env.DB, scope, productIds);
  const settings = toSettingsDto(inputs.settings);
  const days = daysIn(range, inputs.timezone ?? DEFAULT_TIMEZONE, at);
  return {
    lines: buildPnl({
      rollups,
      spendByCurrency: new Map(
        totals.map(({ currency, spendMinor }) => [currency, spendMinor]),
      ),
      productCosts: new Map(
        inputs.products.map(({ id, costMinor, currency }) => [
          id,
          { costMinor, currency },
        ]),
      ),
      commissionBps: settings.commissionBps,
      fixedCosts: settings.fixedCosts,
      days,
    }),
    days,
    updatedAt,
    stale,
    failedAccounts,
  };
}

export async function getAccountingSettings(
  db: D1Database,
  scope: Scope,
): Promise<AccountingSettingsDto> {
  return toSettingsDto(await findAccountingSettings(db, scope));
}

export async function putAccountingSettings(
  db: D1Database,
  scope: Scope,
  settings: AccountingSettings,
  requestId: string,
): Promise<AccountingSettingsDto> {
  const at = now();
  const audit = manualAuditEntry(scope, requestId, {
    action: "accounting.settings.update",
    objectType: "accounting_settings",
    detail: {
      commissionBps: settings.commissionBps,
      fixedCostsCount: settings.fixedCosts.length,
    },
  });
  await upsertAccountingSettings(db, scope, settings, audit, at);
  return toSettingsDto({ ...settings, updatedAt: at });
}
