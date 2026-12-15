import type { ReactNode } from "react";
import { cx, focusRing, labelClass } from "./classes";

type OptionCardProps = {
  name: string;
  title: string;
  description?: string;
  checked: boolean;
  onSelect: () => void;
};

export function OptionCard({
  name,
  title,
  description,
  checked,
  onSelect,
}: OptionCardProps) {
  return (
    <label
      className={cx(
        "flex cursor-pointer flex-col gap-1 rounded-lg border-2 p-4 transition-transform duration-fast ease-out active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        checked
          ? "border-primary bg-primary-soft"
          : "border-rule bg-surface hover:border-rule-strong",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className={cx("sr-only", focusRing)}
      />
      <span className="font-semibold">{title}</span>
      {description && (
        <span className="text-sm text-ink-muted">{description}</span>
      )}
    </label>
  );
}

type OptionCardGroupProps = {
  legend: string;
  children: ReactNode;
};

export function OptionCardGroup({ legend, children }: OptionCardGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cx(labelClass, "mb-1")}>{legend}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
