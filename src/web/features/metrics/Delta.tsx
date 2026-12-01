import { t } from "../../i18n/es-AR";
import { cx } from "../../components/classes";
import { Icon } from "../../components/Icon";
import { computeDelta, type DeltaSense, type DeltaTone } from "./compute-delta";
import { formatPercent, formatPercentPlain } from "./metric-format";

const SYMBOL = { same: "=", none: "—" } as const;
const ARROW = { up: "sortUp", down: "sortDown" } as const;

const toneClass: Record<DeltaTone, string> = {
  gain: "text-gain",
  loss: "text-loss",
  neutral: "text-ink-muted",
  muted: "text-ink-subtle",
};

type DeltaProps = {
  sense: DeltaSense;
  current: number | null;
  previous: number | null;
  onPrimary?: boolean;
};

export function Delta({ sense, current, previous, onPrimary }: DeltaProps) {
  const { direction, tone, percent } = computeDelta(sense, current, previous);
  const visible =
    direction === "none" ? (
      SYMBOL.none
    ) : (
      <>
        {direction === "same" ? SYMBOL.same : <Icon name={ARROW[direction]} />}{" "}
        {formatPercent(percent, direction === "same" ? "never" : "exceptZero")}
      </>
    );
  const verdict =
    tone === "gain"
      ? `, ${t("metrics.delta.better")}`
      : tone === "loss"
        ? `, ${t("metrics.delta.worse")}`
        : "";
  const spoken =
    direction === "up" || direction === "down"
      ? `${t(`metrics.delta.${direction}`)} ${formatPercentPlain(percent)} ${t("metrics.delta.vsPrevious")}${verdict}`
      : t(`metrics.delta.${direction}`);

  return (
    <span
      className={cx(
        "block text-sm tabular-nums",
        onPrimary ? "font-medium text-on-primary" : toneClass[tone],
      )}
    >
      <span aria-hidden="true">{visible}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
