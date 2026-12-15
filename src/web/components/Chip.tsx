import type { ReactNode } from "react";
import { t } from "../i18n/es-AR";
import { gradeBarClass } from "./AlertGrade";
import { cx, focusRing } from "./classes";
import { Icon } from "./Icon";

const chipBase = "inline-flex items-center gap-1 border text-sm";

const tagClass = cx(chipBase, "rounded-xs px-2 py-0.5");

const pillClass = cx(
  chipBase,
  "min-h-9 rounded-full px-3 pointer-coarse:min-h-11",
);

type ToggleChipProps = {
  pressed: boolean;
  onToggle: (pressed: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
};

export function ToggleChip({
  pressed,
  onToggle,
  disabled,
  children,
}: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => onToggle(!pressed)}
      className={cx(
        pillClass,
        "disabled:text-ink-subtle",
        pressed
          ? "border-primary bg-primary-soft font-semibold text-ink"
          : "border-rule-strong bg-surface text-ink hover-fine:border-primary",
        focusRing,
      )}
    >
      {pressed && <Icon name="check" />}
      {children}
    </button>
  );
}

type RemovableChipProps = {
  label: string;
  onRemove: () => void;
};

export function RemovableChip({ label, onRemove }: RemovableChipProps) {
  return (
    <span className={cx(tagClass, "border-rule-strong bg-surface text-ink")}>
      {label}
      <button
        type="button"
        aria-label={`${t("chip.remove")} ${label}`}
        onClick={onRemove}
        className={cx("rounded-xs px-1 hover:bg-paper", focusRing)}
      >
        <Icon name="close" />
      </button>
    </span>
  );
}

export type StatusTone =
  "ready" | "error" | "warn" | "progress" | "paused" | "draft";

const statusStyle: Record<StatusTone, string> = {
  ready: "border-grade-ok text-grade-ok-ink",
  error: "border-grade-severe text-grade-severe-ink",
  warn: "border-grade-warn text-grade-warn-ink",
  progress: "border-primary text-primary",
  paused: "border-rule-strong text-ink-muted",
  draft: "border-pencil text-pencil",
};

type StatusChipProps = {
  tone: StatusTone;
  children: ReactNode;
};

export function StatusChip({ tone, children }: StatusChipProps) {
  return (
    <span className={cx(gradeBarClass, statusStyle[tone])}>{children}</span>
  );
}

export function NeutralChip({ children }: { children: ReactNode }) {
  return (
    <span className={cx(tagClass, "border-rule-strong text-ink")}>
      {children}
    </span>
  );
}
