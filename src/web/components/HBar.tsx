import type { Grade } from "./AlertGrade";
import { cx } from "./classes";

export type HBarTone = "neutral" | "primary" | "accent" | Grade;

export interface HBarProps {
  value: number;
  max: number;
  label: string;
  tone?: HBarTone;
  className?: string;
}

const toneClass: Record<HBarTone, string> = {
  neutral: "bg-ink-subtle",
  primary: "bg-primary",
  accent: "bg-accent",
  ok: "bg-grade-ok",
  watch: "bg-grade-watch",
  warn: "bg-grade-warn",
  severe: "bg-grade-severe",
};

const barWidthPercent = (value: number, max: number) =>
  max > 0 ? (Math.max(value, 0) / max) * 100 : 0;

export function HBar({
  value,
  max,
  label,
  tone = "neutral",
  className,
}: HBarProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cx(
        "h-2 w-full overflow-hidden rounded-full bg-surface-sunken",
        className,
      )}
    >
      <div
        className={cx("h-full rounded-full", toneClass[tone])}
        style={{ width: `${barWidthPercent(value, max)}%` }}
      />
    </div>
  );
}
