import type { MetricsTotalsDto } from "../../../shared/schemas/metrics";
import { KpiHero } from "../../components/KpiHero";
import { Skeleton } from "../../components/Skeleton";
import { Delta } from "../../features/metrics/Delta";
import {
  formatMetric,
  KPI_KEYS,
  METRICS,
  NO_VALUE,
} from "../../features/metrics/metric-format";
import { t } from "../../i18n/es-AR";

const timeFormat = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export type UpdateInfo = { updatedAt: string | null; stale: boolean };

type KpiRowProps = {
  totals?: MetricsTotalsDto;
  previous?: MetricsTotalsDto;
  loading: boolean;
  currencyLabel?: string;
  update?: UpdateInfo;
};

function updatedText({ updatedAt, stale }: UpdateInfo): string {
  const time = updatedAt ? timeFormat.format(new Date(updatedAt)) : NO_VALUE;
  const suffix = stale ? ` · ${t("metrics.stale")}` : "";
  return `${t("metrics.updatedAt")} ${time}${suffix}`;
}

export function KpiRow({
  totals,
  previous,
  loading,
  currencyLabel,
  update,
}: KpiRowProps) {
  const label = currencyLabel
    ? `${t("metrics.summary")} ${currencyLabel}`
    : t("metrics.summary");

  return (
    <section aria-label={label} className="mb-4">
      <KpiHero
        title={currencyLabel}
        subtitle={update && !loading ? updatedText(update) : undefined}
        items={KPI_KEYS.map((key) => ({
          label: t(METRICS[key].label),
          value: loading ? (
            <Skeleton className="h-8 w-24 opacity-50" />
          ) : (
            formatMetric(key, totals?.[key] ?? null, totals?.currency ?? "")
          ),
          delta: !loading && (
            <Delta
              sense={METRICS[key].sense}
              current={totals?.[key] ?? null}
              previous={previous?.[key] ?? null}
              onPrimary
            />
          ),
        }))}
      />
    </section>
  );
}
