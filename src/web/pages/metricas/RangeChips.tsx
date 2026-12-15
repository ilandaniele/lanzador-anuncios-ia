import { useId } from "react";
import { cx, labelClass } from "../../components/classes";
import {
  RANGE_OPTIONS,
  type RangeOption,
} from "../../features/metrics/metrics-filters";
import { t } from "../../i18n/es-AR";

type RangeChipsProps = {
  value: RangeOption;
  onChange: (value: RangeOption) => void;
};

export function RangeChips({ value, onChange }: RangeChipsProps) {
  const name = useId();

  return (
    <fieldset className="flex min-w-0 flex-col gap-1">
      <legend className={cx(labelClass, "mb-1")}>{t("metrics.range")}</legend>
      <div className="flex flex-wrap gap-2">
        {RANGE_OPTIONS.map((option) => (
          <label key={option} className="relative flex">
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="peer sr-only"
            />
            <span className="flex min-h-9 cursor-pointer items-center whitespace-nowrap rounded-full border border-rule bg-surface px-3 text-sm text-ink transition-colors duration-fast ease-out hover-fine:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:font-semibold peer-checked:text-on-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus pointer-coarse:min-h-11">
              {t(`metrics.rangeChips.${option}`)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
