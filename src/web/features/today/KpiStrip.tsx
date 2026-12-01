import { KpiHero } from "../../components/KpiHero";
import { t } from "../../i18n/es-AR";
import { Delta } from "../metrics/Delta";
import { METRICS } from "../metrics/metric-format";
import { BulletinSection } from "./BulletinSection";
import { kpiText } from "./kpi-text";
import { type CurrencyTotal, hasSpend, KPI_METRICS, kpiValues } from "./totals";

function CurrencyKpis({ total }: { total: CurrencyTotal }) {
  const values = kpiValues(total);
  return (
    <KpiHero
      title={total.currency}
      subtitle={t("bulletin.kpi.vsYesterday")}
      items={KPI_METRICS.map((metric) => {
        const { label, sense } = METRICS[metric];
        const { current, previous } = values[metric];
        return {
          label: t(label),
          value: kpiText(metric, current, total.currency),
          delta: (
            <Delta
              sense={sense}
              current={current}
              previous={previous}
              onPrimary
            />
          ),
        };
      })}
    />
  );
}

export function KpiStrip({ totals }: { totals: CurrencyTotal[] }) {
  const active = totals.filter(hasSpend);
  return (
    <BulletinSection title={t("bulletin.kpi.title")}>
      {active.length === 0 ? (
        <p className="py-3 text-ink-muted">{t("bulletin.kpi.empty")}</p>
      ) : (
        <div className="grid gap-4">
          {active.map((total) => (
            <CurrencyKpis key={total.currency} total={total} />
          ))}
        </div>
      )}
    </BulletinSection>
  );
}
