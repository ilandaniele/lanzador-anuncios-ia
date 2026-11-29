import {
  COMMISSION_BPS_MAX,
  type AccountingSettings,
  type AccountingSettingsDto,
  type FixedCost,
} from "../../../shared/schemas/accounting";
import { t } from "../../i18n/es-AR";
import { formatMinorForInput, parseMoneyToMinor } from "../../lib/money";

export interface FixedCostDraft {
  key: string;
  label: string;
  amountMinor: number | null;
  currency: string;
}

export interface SettingsDraft {
  commission: string;
  fixedCosts: FixedCostDraft[];
}

export interface SettingsErrors {
  commission?: string;
  fixedCosts: Record<string, { label?: string; amount?: string }>;
}

const newKey = () => crypto.randomUUID();

export const toDraft = (settings: AccountingSettingsDto): SettingsDraft => ({
  commission: formatMinorForInput(settings.commissionBps),
  fixedCosts: settings.fixedCosts.map((cost) => ({
    ...cost,
    key: newKey(),
  })),
});

export const emptyFixedCost = (currency: string): FixedCostDraft => ({
  key: newKey(),
  label: "",
  amountMinor: null,
  currency,
});

const commissionBps = (draft: SettingsDraft) =>
  parseMoneyToMinor(draft.commission);

export function validate(draft: SettingsDraft): SettingsErrors {
  const bps = commissionBps(draft);
  return {
    commission:
      bps === null || bps > COMMISSION_BPS_MAX
        ? t("accounting.settings.commissionInvalid")
        : undefined,
    fixedCosts: Object.fromEntries(
      draft.fixedCosts.flatMap(({ key, label, amountMinor }) => {
        const errors = {
          label: label.trim()
            ? undefined
            : t("accounting.settings.fixedLabelInvalid"),
          amount:
            amountMinor === null
              ? t("accounting.settings.fixedAmountInvalid")
              : undefined,
        };
        return errors.label || errors.amount ? [[key, errors]] : [];
      }),
    ),
  };
}

export const isValid = ({ commission, fixedCosts }: SettingsErrors) =>
  !commission && Object.keys(fixedCosts).length === 0;

export const toRequest = (draft: SettingsDraft): AccountingSettings => ({
  commissionBps: commissionBps(draft) ?? 0,
  fixedCosts: draft.fixedCosts.map(
    ({ label, amountMinor, currency }): FixedCost => ({
      label: label.trim(),
      amountMinor: amountMinor ?? 0,
      currency,
    }),
  ),
});

export const hasChanges = (
  initial: AccountingSettingsDto,
  draft: SettingsDraft,
) =>
  JSON.stringify(toRequest(draft)) !==
  JSON.stringify({
    commissionBps: initial.commissionBps,
    fixedCosts: initial.fixedCosts,
  });
