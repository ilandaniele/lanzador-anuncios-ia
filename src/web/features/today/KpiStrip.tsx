import { t } from "../../i18n/es-AR";
import { Delta } from "../metrics/Delta";
import { METRICS } from "../metrics/metric-format";
import { BulletinSection } from "./BulletinSection";
import { kpiText } from "./kpi-text";
import { type CurrencyTotal, hasSpend, KPI_METRICS, kpiValues } from "./totals";

function CurrencyKpis({ total }: { total: CurrencyTotal }) {
  const values = kpiValues(total);
  return (
    <div className="border-b border-hairline py-3 last:border-b-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
        {total.currency}
      </p>
      <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
        {KPI_METRICS.map((metric) => {
          const { label, sense } = METRICS[metric];
          const { current, previous } = values[metric];
          return (
            <div key={metric}>
              <dt className="text-sm text-ink-muted">{t(label)}</dt>
              <dd className="text-xl font-semibold">
                {kpiText(metric, current, total.currency)}
              </dd>
              <dd>
                <Delta sense={sense} current={current} previous={previous} />
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function KpiStrip({ totals }: { totals: CurrencyTotal[] }) {
  const active = totals.filter(hasSpend);
  return (
    <BulletinSection
      title={t("bulletin.kpi.title")}
      aside={active.length > 0 && t("bulletin.kpi.vsYesterday")}
    >
      {active.length === 0 ? (
        <p className="py-3 text-ink-muted">{t("bulletin.kpi.empty")}</p>
      ) : (
        active.map((total) => (
          <CurrencyKpis key={total.currency} total={total} />
        ))
      )}
    </BulletinSection>
  );
}
