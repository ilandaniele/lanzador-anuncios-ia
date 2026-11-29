import { t } from "../i18n/es-AR";
import { cx } from "./classes";

export const GRADES = ["ok", "watch", "warn", "severe"] as const;
export type Grade = (typeof GRADES)[number];

export interface AlertGradeProps {
  grade: Grade;
  label?: string;
  className?: string;
}

const GRADE_LABEL_KEYS = {
  ok: "ui.grade.ok",
  watch: "ui.grade.watch",
  warn: "ui.grade.warn",
  severe: "ui.grade.severe",
} as const;

export const gradeBarClass =
  "inline-flex items-center border-l-[3px] pl-2 text-xs font-semibold uppercase tracking-wide tabular-nums";

const gradeClass: Record<Grade, string> = {
  ok: "border-grade-ok text-grade-ok-ink",
  watch: "border-grade-watch text-grade-watch-ink",
  warn: "border-grade-warn text-grade-warn-ink",
  severe: "border-grade-severe text-grade-severe-ink",
};

export function AlertGrade({ grade, label, className }: AlertGradeProps) {
  return (
    <span
      data-grade={grade}
      className={cx(gradeBarClass, gradeClass[grade], className)}
    >
      {label ?? t(GRADE_LABEL_KEYS[grade])}
    </span>
  );
}
