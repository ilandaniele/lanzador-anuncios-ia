import type { ProductSpendDto } from "../../../shared/schemas/metrics";
import { cx, focusRing } from "../../components/classes";
import { HBar } from "../../components/HBar";
import { groupByCurrency } from "../../features/metrics/group-by-currency";
import { formatMetric } from "../../features/metrics/metric-format";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";

const HEADER_CLASS =
  "py-2 text-xs font-medium uppercase tracking-wide text-ink-muted";

const productLabel = ({ productName }: ProductSpendDto) =>
  productName ?? t("metricsCharts.noProduct");

export function ProductSpend({ products }: { products: ProductSpendDto[] }) {
  return (
    <div className="flex flex-col gap-6">
      {groupByCurrency(products).map(([currency, rows]) => {
        const max = Math.max(...rows.map(({ spendMinor }) => spendMinor));
        return (
          <div
            key={currency}
            role="region"
            aria-label={`${t("metricsCharts.productTitle")} ${currency}`}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region needs keyboard access
            tabIndex={0}
            className={cx("overflow-x-auto", focusRing)}
          >
            <table className="w-full min-w-xl text-sm">
              <caption className="mb-1 text-left text-xs font-medium uppercase tracking-wide text-ink-muted">
                <span className="sr-only">
                  {t("metricsCharts.productTitle")}
                </span>{" "}
                {currency}
              </caption>
              <thead>
                <tr className="border-b border-hairline text-left">
                  <th scope="col" className={HEADER_CLASS}>
                    {t("metricsCharts.product")}
                  </th>
                  <th scope="col" className={cx(HEADER_CLASS, "w-2/5")}>
                    {t("metrics.col.spendMinor")}
                  </th>
                  <th
                    scope="col"
                    className={cx(HEADER_CLASS, "pl-3 text-right")}
                  >
                    {t("metrics.col.purchases")}
                  </th>
                  <th
                    scope="col"
                    className={cx(HEADER_CLASS, "pl-3 text-right")}
                  >
                    {t("metrics.col.cpaMinor")}
                  </th>
                  <th
                    scope="col"
                    className={cx(HEADER_CLASS, "pl-3 text-right")}
                  >
                    {t("metrics.col.roas")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const spend = formatMoney(row.spendMinor, currency);
                  return (
                    <tr
                      key={row.productId ?? ""}
                      className="border-b border-hairline"
                    >
                      <th
                        scope="row"
                        className={cx(
                          "py-2 pr-3 text-left font-medium",
                          row.productId === null && "text-ink-muted",
                        )}
                      >
                        {productLabel(row)}
                      </th>
                      <td className="py-2 pr-3">
                        <span className="tabular-nums">{spend}</span>
                        <HBar
                          value={row.spendMinor}
                          max={max}
                          tone="neutral"
                          label={`${t("metricsCharts.productBarLabel")} ${productLabel(row)}: ${spend}`}
                          className="mt-1"
                        />
                      </td>
                      <td className="py-2 pl-3 text-right tabular-nums">
                        {formatMetric("purchases", row.purchases, currency)}
                      </td>
                      <td className="py-2 pl-3 text-right tabular-nums">
                        {formatMetric("cpaMinor", row.cpaMinor, currency)}
                      </td>
                      <td className="py-2 pl-3 text-right tabular-nums">
                        {formatMetric("roas", row.roas, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
