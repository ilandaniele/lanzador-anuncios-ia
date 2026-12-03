import { useState } from "react";
import type { TopAdDto } from "../../../shared/schemas/metrics";
import { AdPreviewDialog } from "../../features/metrics/AdPreviewDialog";
import { AnalyzeAdsButton } from "../../features/metrics/AnalyzeAdsButton";
import {
  TOP_ADS_GRID_CLASS,
  TopAdCard,
} from "../../features/metrics/TopAdCard";
import { TopAdsAnalysisPanel } from "../../features/metrics/TopAdsAnalysisPanel";
import { useAnalyzeTopAds } from "../../features/metrics/use-analyze-top-ads";
import { useCanEdit } from "../../features/products/use-can-edit";
import { t } from "../../i18n/es-AR";
import { TopAdsBoundary } from "./TopAdsBoundary";
import type { MetricsTabProps } from "./tabs";

const GALLERY_LIMIT = 48;

const noop = () => undefined;

function AdGallery({
  workspaceId,
  filters,
  ads,
}: Pick<MetricsTabProps, "workspaceId" | "filters"> & { ads: TopAdDto[] }) {
  const [previewed, setPreviewed] = useState<TopAdDto | null>(null);
  const canEdit = useCanEdit(workspaceId);
  const analysis = useAnalyzeTopAds(workspaceId);

  return (
    <>
      {canEdit && (
        <div className="mb-4 flex justify-end">
          <AnalyzeAdsButton
            analyzing={analysis.isPending}
            onAnalyze={() => analysis.mutate({ filters, ads })}
          />
        </div>
      )}
      <TopAdsAnalysisPanel analysis={analysis} ads={ads} />
      <ul
        aria-label={t("metricsCharts.galleryLabel")}
        className={TOP_ADS_GRID_CLASS}
      >
        {ads.map((ad) => (
          <TopAdCard
            key={ad.adId}
            ad={ad}
            selectable={false}
            chosen={false}
            blocked={false}
            onToggle={noop}
            onPreview={() => setPreviewed(ad)}
          />
        ))}
      </ul>
      {previewed && (
        <AdPreviewDialog
          workspaceId={workspaceId}
          ad={previewed}
          onClose={() => setPreviewed(null)}
        />
      )}
    </>
  );
}

export default function GaleriaTab({ workspaceId, filters }: MetricsTabProps) {
  return (
    <TopAdsBoundary
      workspaceId={workspaceId}
      filters={filters}
      limit={GALLERY_LIMIT}
    >
      {(ads) => (
        <AdGallery workspaceId={workspaceId} filters={filters} ads={ads} />
      )}
    </TopAdsBoundary>
  );
}
