import type { TodayResponse } from "../../../shared/schemas/today";
import { t } from "../../i18n/es-AR";
import { computeDelta } from "../metrics/compute-delta";
import { formatPercentPlain } from "../metrics/metric-format";
import { type CurrencyTotal, hasSpend, totalsByCurrency } from "./totals";

const countLabel = (count: number, one: string, many: string) =>
  count === 1 ? one : `${count} ${many}`;

function attentionSentence({ alerts, proposals }: TodayResponse) {
  const parts = [
    alerts.length > 0 &&
      countLabel(
        alerts.length,
        t("bulletin.summary.alertOne"),
        t("bulletin.summary.alertMany"),
      ),
    proposals.pendingCount > 0 &&
      countLabel(
        proposals.pendingCount,
        t("bulletin.summary.proposalOne"),
        t("bulletin.summary.proposalMany"),
      ),
  ].filter(Boolean);
  return parts.length === 0
    ? t("bulletin.summary.calm")
    : `${parts.join(` ${t("bulletin.summary.and")} `)} ${t("bulletin.summary.toReview")}`;
}

function spendDirection({
  spendTodayMinor,
  spendYesterdayMinor,
}: CurrencyTotal) {
  const { direction, percent } = computeDelta(
    "neutral",
    spendTodayMinor,
    spendYesterdayMinor,
  );
  if (direction === "up" || direction === "down")
    return `${t(`metrics.delta.${direction}`)} ${formatPercentPlain(percent)} ${t("bulletin.summary.spendVsYesterday")}`;
  return t(
    direction === "same"
      ? "bulletin.summary.spendEqual"
      : "bulletin.summary.spendNoBaseline",
  );
}

function spendSentence(data: TodayResponse) {
  const totals = totalsByCurrency(data.accounts).filter(hasSpend);
  if (totals.length === 0) return t("bulletin.summary.spendNone");
  return `${totals
    .map(
      (total) =>
        `${t("bulletin.summary.spendIn")} ${total.currency} ${spendDirection(total)}`,
    )
    .join(", ")}.`;
}

export const bulletinSummary = (data: TodayResponse) =>
  `${attentionSentence(data)} ${spendSentence(data)}`;
