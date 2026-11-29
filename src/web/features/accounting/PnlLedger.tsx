import type { ReactNode } from "react";
import type { AccountingLineDto } from "../../../shared/schemas/accounting";
import { cx } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";
import {
  formatDeduction,
  formatLineRoas,
  formatMargin,
  formatTicket,
} from "./ledger-format";

const LABEL_CLASS = "py-2 pr-4 text-left font-normal";
const VALUE_CLASS = "py-2 text-right tabular-nums";

function Row({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <tr className={cx("border-b border-hairline", className)}>
      <th scope="row" className={LABEL_CLASS}>
        {label}
      </th>
      <td className={VALUE_CLASS}>{children}</td>
    </tr>
  );
}

const DEDUCTIONS = [
  ["spend", "spendMinor"],
  ["productCost", "productCostMinor"],
  ["commission", "commissionMinor"],
  ["fixedCosts", "fixedCostsMinor"],
] as const satisfies readonly [string, keyof AccountingLineDto][];

export function PnlLedger({ line }: { line: AccountingLineDto }) {
  const { currency, profitMinor } = line;
  const isLoss = profitMinor < 0;

  return (
    <table className="w-full max-w-xl">
      <caption className="mb-1 text-left text-xs font-medium uppercase tracking-wide text-ink-muted">
        {currency}
      </caption>
      <tbody>
        <Row label={t("accounting.ledger.revenue")}>
          {formatMoney(line.revenueMinor, currency)}
        </Row>
        {DEDUCTIONS.map(([label, field]) => (
          <Row key={label} label={t(`accounting.ledger.${label}`)}>
            {formatDeduction(line[field], currency)}
          </Row>
        ))}
        <Row
          label={t(
            isLoss ? "accounting.ledger.loss" : "accounting.ledger.profit",
          )}
          className="border-t border-rule-strong text-lg font-semibold"
        >
          <span className={isLoss ? "text-loss" : "text-gain"}>
            {formatMoney(profitMinor, currency)}
          </span>
        </Row>
        <Row label={t("accounting.ledger.margin")} className="text-ink-muted">
          {formatMargin(line)}
        </Row>
        <Row label={t("accounting.ledger.ticket")} className="text-ink-muted">
          {formatTicket(line)}
        </Row>
        <Row label={t("metrics.col.roas")} className="text-ink-muted">
          {formatLineRoas(line)}
        </Row>
      </tbody>
    </table>
  );
}
