import { cardClass, cx } from "../../components/classes";
import { KpiHero, type KpiHeroItem } from "../../components/KpiHero";
import { t } from "../../i18n/es-AR";
import { Delta } from "../metrics/Delta";
import { METRICS } from "../metrics/metric-format";
import { kpiText } from "./kpi-text";
import {
  type CurrencyTotal,
  hasSpend,
  KPI_METRICS,
  type KpiMetric,
  kpiValues,
} from "./totals";

const LEAD_METRIC: KpiMetric = "spendMinor";
const SUPPORT_METRICS = KPI_METRICS.filter((metric) => metric !== LEAD_METRIC);

function CurrencyKpis({ total }: { total: CurrencyTotal }) {
  const values = kpiValues(total);
  const toItem = (metric: KpiMetric): KpiHeroItem => {
    const { label, sense } = METRICS[metric];
    const { current, previous } = values[metric];
    return {
      label: t(label),
      value: kpiText(metric, current, total.currency),
      delta: (
        <Delta sense={sense} current={current} previous={previous} onPrimary />
      ),
      detail: `${t("bulletin.kpi.yesterday")} ${kpiText(metric, previous, total.currency)}`,
    };
  };
  return (
    <KpiHero
      title={total.currency}
      lead={toItem(LEAD_METRIC)}
      items={SUPPORT_METRICS.map(toItem)}
    />
  );
}

export function KpiStrip({ totals }: { totals: CurrencyTotal[] }) {
  const active = totals.filter(hasSpend);
  return (
    <section aria-label={t("bulletin.kpi.title")} className="grid gap-4">
      {active.length === 0 ? (
        <p className={cx(cardClass, "p-8 text-center text-ink-muted")}>
          {t("bulletin.kpi.empty")}
        </p>
      ) : (
        active.map((total) => (
          <CurrencyKpis key={total.currency} total={total} />
        ))
      )}
    </section>
  );
}
