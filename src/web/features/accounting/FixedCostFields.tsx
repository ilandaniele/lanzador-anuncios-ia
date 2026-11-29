import { Button } from "../../components/Button";
import { MoneyInput } from "../../components/MoneyInput";
import { Select } from "../../components/Select";
import { Input } from "../../components/TextField";
import { t } from "../../i18n/es-AR";
import { currencyOptions } from "../settings/general-options";
import type { FixedCostDraft, SettingsErrors } from "./settings-draft";

type FixedCostFieldsProps = {
  cost: FixedCostDraft;
  errors: SettingsErrors["fixedCosts"][string] | undefined;
  onChange: (patch: Partial<FixedCostDraft>) => void;
  onRemove: () => void;
};

export function FixedCostFields({
  cost,
  errors,
  onChange,
  onRemove,
}: FixedCostFieldsProps) {
  return (
    <li className="flex flex-wrap items-start gap-3 border-b border-hairline pb-4">
      <div className="min-w-48 flex-1">
        <Input
          label={t("accounting.settings.fixedLabel")}
          value={cost.label}
          error={errors?.label}
          onChange={(event) => onChange({ label: event.target.value })}
        />
      </div>
      <div className="w-44">
        <MoneyInput
          label={t("accounting.settings.fixedAmount")}
          currency={cost.currency}
          value={cost.amountMinor}
          error={errors?.amount}
          onChange={(amountMinor) => onChange({ amountMinor })}
        />
      </div>
      <div className="w-28">
        <Select
          label={t("accounting.settings.fixedCurrency")}
          options={currencyOptions(cost.currency)}
          value={cost.currency}
          onChange={(event) => onChange({ currency: event.target.value })}
        />
      </div>
      <Button
        variant="ghost"
        className="mt-7"
        aria-label={`${t("accounting.settings.remove")} ${cost.label}`.trim()}
        onClick={onRemove}
      >
        {t("accounting.settings.remove")}
      </Button>
    </li>
  );
}
