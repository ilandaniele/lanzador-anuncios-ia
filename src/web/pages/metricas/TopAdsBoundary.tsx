import type { ReactNode } from "react";
import type { TopAdDto } from "../../../shared/schemas/metrics";
import { Button } from "../../components/Button";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { isRangeComplete } from "../../features/metrics/metrics-filters";
import { TOP_ADS_GRID_CLASS } from "../../features/metrics/TopAdCard";
import { useTopAds } from "../../features/metrics/use-top-ads";
import { t } from "../../i18n/es-AR";
import type { MetricsTabProps } from "./tabs";

const SKELETON_CARDS = 8;

type TopAdsBoundaryProps = Pick<MetricsTabProps, "workspaceId" | "filters"> & {
  limit?: number;
  children: (ads: TopAdDto[]) => ReactNode;
};

export function TopAdsBoundary({
  workspaceId,
  filters,
  limit,
  children,
}: TopAdsBoundaryProps) {
  const topAds = useTopAds(workspaceId, filters, limit);

  if (!isRangeComplete(filters))
    return <p className="text-ink-muted">{t("metrics.customHint")}</p>;
  if (topAds.isPending)
    return (
      <SkeletonRegion
        label={t("metrics.topAds.loading")}
        className={TOP_ADS_GRID_CLASS}
      >
        {Array.from({ length: SKELETON_CARDS }, (_, index) => (
          <Skeleton key={index} className="h-48" />
        ))}
      </SkeletonRegion>
    );
  if (topAds.isError)
    return (
      <div className="flex flex-col items-center gap-2 py-6">
        <p role="alert" className="text-loss">
          {t("metrics.topAds.loadError")}
        </p>
        <Button variant="secondary" onClick={() => void topAds.refetch()}>
          {t("errors.retry")}
        </Button>
      </div>
    );

  const ads = topAds.data.data.filter(
    ({ adAccountId }) =>
      !filters.adAccountId || adAccountId === filters.adAccountId,
  );
  if (ads.length === 0)
    return (
      <p className="py-6 text-center text-ink-muted">
        {t("metrics.topAds.empty")}
      </p>
    );
  return <>{children(ads)}</>;
}
