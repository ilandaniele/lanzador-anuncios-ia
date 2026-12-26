import type { AuditEntryDto } from "../../../shared/schemas/audit";
import { t } from "../../i18n/text";
import { formatMinorForInput } from "../../lib/money";

const KNOWN_ACTIONS = [
  "meta.campaign.create",
  "meta.adset.create",
  "meta.ad.create",
  "meta.status.update",
  "meta.budget.scale",
  "meta.launch.activate",
  "meta.connection.connect",
  "meta.connection.disconnect",
  "meta.connection.refresh_assets",
  "meta.assets.update",
  "meta.deauthorized",
  "launch.campaign.create",
  "launch.adset.create",
  "launch.creative.create",
  "launch.ad.create",
  "google.connection.connect",
  "google.connection.disconnect",
  "pilot.proposal.approve",
  "pilot.proposal.dismiss",
  "pilot.rules.update",
  "member.invite",
  "member.join",
  "member.role.update",
  "member.remove",
  "workspace.delete",
  "workspace.disable",
  "settings.update",
  "accounting.settings.update",
  "campaign.protect",
  "campaign.unprotect",
  "billing.subscription.create",
  "billing.subscription.update",
  "billing.subscription.cancel",
] as const;

const KNOWN_FIELDS = ["status", "dailyBudgetMinor", "protected"] as const;

const isKnown = <Known extends string>(
  known: readonly Known[],
  value: string,
): value is Known => (known as readonly string[]).includes(value);

export const actionLabel = (action: string) =>
  isKnown(KNOWN_ACTIONS, action) ? t(`history.audit.action.${action}`) : action;

const fieldLabel = (field: string) =>
  isKnown(KNOWN_FIELDS, field) ? t(`history.audit.field.${field}`) : field;

const MONEY_FIELDS: readonly string[] = ["dailyBudgetMinor"];

function valueLabel(field: string, value: unknown): string {
  if (value === undefined || value === null)
    return t("history.audit.emptyValue");
  if (typeof value === "number" && MONEY_FIELDS.includes(field))
    return formatMinorForInput(value);
  if (typeof value === "boolean")
    return t(value ? "history.audit.yes" : "history.audit.no");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

export type FieldChange = { field: string; before: string; after: string };

export function detailChanges({ detail }: AuditEntryDto): FieldChange[] {
  const before = asRecord(detail?.before);
  const after = asRecord(detail?.after);
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return fields.map((field) => ({
    field: fieldLabel(field),
    before: valueLabel(field, before[field]),
    after: valueLabel(field, after[field]),
  }));
}

export const proposalIdOf = ({ origin, detail }: AuditEntryDto) =>
  origin === "pilot" && typeof detail?.proposalId === "string"
    ? detail.proposalId
    : undefined;
