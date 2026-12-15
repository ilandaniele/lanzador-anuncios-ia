import { ToggleChip } from "../../components/Chip";
import { cx, labelClass } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";

const PRESET_MINOR_AMOUNTS = [1000, 2000, 5000, 10000];

type BudgetPresetsProps = {
  valueMinor: number | null;
  capMinor: number;
  currency: string;
  onSelect: (minor: number) => void;
};

export function BudgetPresets({
  valueMinor,
  capMinor,
  currency,
  onSelect,
}: BudgetPresetsProps) {
  const presets = PRESET_MINOR_AMOUNTS.filter((minor) => minor <= capMinor);

  if (presets.length === 0) return null;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cx(labelClass, "mb-1")}>
        {t("launcher.step5.presetsLegend")}
      </legend>
      <ul className="flex flex-wrap gap-2">
        {presets.map((minor) => (
          <li key={minor}>
            <ToggleChip
              pressed={valueMinor === minor}
              onToggle={() => onSelect(minor)}
            >
              {formatMoney(minor, currency)}
            </ToggleChip>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
