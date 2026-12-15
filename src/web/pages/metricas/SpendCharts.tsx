import type { ReactNode } from "react";
import type {
  DailyPointDto,
  ProductSpendDto,
} from "../../../shared/schemas/metrics";
import { cardClass, cx } from "../../components/classes";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t, type TextKey } from "../../i18n/es-AR";
import { DailySpend } from "./DailySpend";
import { ProductSpend } from "./ProductSpend";

const SKELETON_ROWS = 5;

type ChartSectionProps = {
  title: TextKey;
  loadingLabel: TextKey;
  emptyMessage: TextKey;
  hint?: TextKey;
  loading: boolean;
  isEmpty: boolean;
  children: ReactNode;
};

function ChartSection({
  title,
  loadingLabel,
  emptyMessage,
  hint,
  loading,
  isEmpty,
  children,
}: ChartSectionProps) {
  return (
    <section className={cx(cardClass, "mt-6 p-5")}>
      <h2 className="mb-3 text-lg font-bold">{t(title)}</h2>
      {loading ? (
        <SkeletonRegion label={t(loadingLabel)} className="flex flex-col gap-3">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} className="h-5" />
          ))}
        </SkeletonRegion>
      ) : isEmpty ? (
        <p className="text-ink-muted">{t(emptyMessage)}</p>
      ) : (
        <>
          {children}
          {hint && <p className="mt-3 text-sm text-ink-muted">{t(hint)}</p>}
        </>
      )}
    </section>
  );
}

type SpendChartsProps = {
  loading: boolean;
  daily: DailyPointDto[] | undefined;
  products: ProductSpendDto[] | undefined;
};

export function SpendCharts({ loading, daily, products }: SpendChartsProps) {
  return (
    <>
      <ChartSection
        title="metricsCharts.dailyTitle"
        loadingLabel="metricsCharts.dailyLoading"
        emptyMessage="metricsCharts.dailyEmpty"
        loading={loading}
        isEmpty={!daily?.length}
      >
        {daily && <DailySpend daily={daily} />}
      </ChartSection>
      {(loading || products) && (
        <ChartSection
          title="metricsCharts.productTitle"
          loadingLabel="metricsCharts.productLoading"
          emptyMessage="metricsCharts.productEmpty"
          hint="metricsCharts.productHint"
          loading={loading}
          isEmpty={!products?.length}
        >
          {products && <ProductSpend products={products} />}
        </ChartSection>
      )}
    </>
  );
}
