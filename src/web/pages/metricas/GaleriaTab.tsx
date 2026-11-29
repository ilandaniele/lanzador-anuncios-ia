import { useState } from "react";
import type { TopAdDto } from "../../../shared/schemas/metrics";
import { AdPreviewDialog } from "../../features/metrics/AdPreviewDialog";
import {
  TOP_ADS_GRID_CLASS,
  TopAdCard,
} from "../../features/metrics/TopAdCard";
import { t } from "../../i18n/es-AR";
import { TopAdsBoundary } from "./TopAdsBoundary";
import type { MetricsTabProps } from "./tabs";

const GALLERY_LIMIT = 48;

const noop = () => undefined;

function AdGallery({
  workspaceId,
  ads,
}: Pick<MetricsTabProps, "workspaceId"> & { ads: TopAdDto[] }) {
  const [previewed, setPreviewed] = useState<TopAdDto | null>(null);

  return (
    <>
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
      {(ads) => <AdGallery workspaceId={workspaceId} ads={ads} />}
    </TopAdsBoundary>
  );
}
