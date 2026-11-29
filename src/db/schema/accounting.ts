import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { workspaces } from "./workspaces";

export const accountingSettings = sqliteTable(
  "accounting_settings",
  {
    workspaceId: text("workspace_id")
      .primaryKey()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    commissionBps: integer("commission_bps").notNull().default(0),
    fixedCosts: text("fixed_costs").notNull().default("[]"),
    updatedBy: text("updated_by").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    check(
      "accounting_settings_bps_check",
      sql`${t.commissionBps} BETWEEN 0 AND 10000`,
    ),
    check(
      "accounting_settings_fixed_costs_check",
      sql`json_valid(${t.fixedCosts})`,
    ),
  ],
);
