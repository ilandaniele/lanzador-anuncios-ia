import { and, inArray } from "drizzle-orm";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import { accountingSettings } from "../../db/schema/accounting";
import { products } from "../../db/schema/products";
import { workspaceSettings } from "../../db/schema/workspaces";
import type { AccountingSettings } from "../../shared/schemas/accounting";
import { auditStatement, type AuditEntry } from "./audit";
import { inWorkspace, type Scope } from "./scope";

const settingsColumns = {
  commissionBps: accountingSettings.commissionBps,
  fixedCosts: accountingSettings.fixedCosts,
  updatedAt: accountingSettings.updatedAt,
};

type SettingsRow = {
  commissionBps: number;
  fixedCosts: string;
  updatedAt: number;
};

export const toAccountingSettings = (row: SettingsRow) => ({
  commissionBps: row.commissionBps,
  fixedCosts: JSON.parse(row.fixedCosts) as AccountingSettings["fixedCosts"],
  updatedAt: row.updatedAt,
});

const selectSettings = (orm: DrizzleD1Database, scope: Scope) =>
  orm
    .select(settingsColumns)
    .from(accountingSettings)
    .where(inWorkspace(accountingSettings, scope))
    .limit(1);

export async function findAccountingSettings(db: D1Database, scope: Scope) {
  const [row] = await selectSettings(drizzle(db), scope);
  return row ? toAccountingSettings(row) : null;
}

export async function findAccountingInputs(
  db: D1Database,
  scope: Scope,
  productIds: string[],
) {
  const orm = drizzle(db);
  const [[settings], [workspace], productRows] = await orm.batch([
    selectSettings(orm, scope),
    orm
      .select({ timezone: workspaceSettings.timezone })
      .from(workspaceSettings)
      .where(inWorkspace(workspaceSettings, scope))
      .limit(1),
    orm
      .select({
        id: products.id,
        costMinor: products.costMinor,
        currency: products.currency,
      })
      .from(products)
      .where(
        and(inWorkspace(products, scope), inArray(products.id, productIds)),
      ),
  ]);
  return {
    settings: settings ? toAccountingSettings(settings) : null,
    timezone: workspace?.timezone ?? null,
    products: productRows,
  };
}

export async function upsertAccountingSettings(
  db: D1Database,
  scope: Scope,
  settings: AccountingSettings,
  audit: AuditEntry,
  at: number,
) {
  const orm = drizzle(db);
  const values = {
    commissionBps: settings.commissionBps,
    fixedCosts: JSON.stringify(settings.fixedCosts),
    updatedBy: scope.userId,
    updatedAt: at,
  };
  await orm.batch([
    orm
      .insert(accountingSettings)
      .values({ workspaceId: scope.workspaceId, ...values })
      .onConflictDoUpdate({
        target: accountingSettings.workspaceId,
        set: values,
      }),
    auditStatement(db, audit),
  ]);
}
