import { useState } from "react";
import { useNavigate } from "react-router";
import type { TopAdDto } from "../../../shared/schemas/metrics";
import { itemFromAd } from "../../features/launch/draft-items";
import { useCreateDraft } from "../../features/launch/use-draft";
import { AnalyzeAdsButton } from "../../features/metrics/AnalyzeAdsButton";
import {
  TOP_ADS_GRID_CLASS,
  TopAdCard,
} from "../../features/metrics/TopAdCard";
import { TopAdsAnalysisPanel } from "../../features/metrics/TopAdsAnalysisPanel";
import { TopAdsSelectionBar } from "../../features/metrics/TopAdsSelectionBar";
import { useAnalyzeTopAds } from "../../features/metrics/use-analyze-top-ads";
import { useCanEdit } from "../../features/products/use-can-edit";
import { workspacePath } from "../../layout/nav-items";
import { TopAdsBoundary } from "./TopAdsBoundary";
import type { MetricsTabProps } from "./tabs";

type SelectableAdsProps = Pick<MetricsTabProps, "workspaceId" | "filters"> & {
  ads: TopAdDto[];
};

function SelectableAds({ workspaceId, filters, ads }: SelectableAdsProps) {
  const navigate = useNavigate();
  const createDraft = useCreateDraft(workspaceId);
  const canEdit = useCanEdit(workspaceId);
  const analysis = useAnalyzeTopAds(workspaceId);
  const [chosenIds, setChosenIds] = useState<ReadonlySet<string>>(new Set());

  const chosen = ads.filter(({ adId }) => chosenIds.has(adId));
  const lockedAccountId = chosen[0]?.adAccountId;

  const toggle = (adId: string) =>
    setChosenIds((current) => {
      const next = new Set(current);
      if (!next.delete(adId)) next.add(adId);
      return next;
    });

  const useInLaunch = () =>
    createDraft.mutate(
      {
        source: "top_ads",
        draft: {
          adAccountAssetId: lockedAccountId,
          ...(filters.productId ? { productId: filters.productId } : {}),
          items: chosen.map(itemFromAd),
        },
      },
      {
        onSuccess: ({ id }) =>
          navigate(workspacePath(workspaceId, `lanzador/${id}`)),
      },
    );

  const analyze = (target: TopAdDto[]) =>
    analysis.mutate({ filters, ads: target });

  return (
    <>
      {canEdit && chosen.length === 0 && (
        <div className="mb-4 flex justify-end">
          <AnalyzeAdsButton
            analyzing={analysis.isPending}
            onAnalyze={() => analyze(ads)}
          />
        </div>
      )}
      <TopAdsAnalysisPanel analysis={analysis} ads={ads} />
      <ul className={TOP_ADS_GRID_CLASS}>
        {ads.map((ad) => {
          const isChosen = chosenIds.has(ad.adId);
          return (
            <TopAdCard
              key={ad.adId}
              ad={ad}
              selectable={canEdit}
              chosen={isChosen}
              blocked={
                !isChosen &&
                lockedAccountId !== undefined &&
                ad.adAccountId !== lockedAccountId
              }
              onToggle={() => toggle(ad.adId)}
            />
          );
        })}
      </ul>
      {chosen.length > 0 && (
        <TopAdsSelectionBar
          count={chosen.length}
          creating={createDraft.isPending}
          failed={createDraft.isError}
          analyzing={analysis.isPending}
          onUse={useInLaunch}
          onAnalyze={() => analyze(chosen)}
        />
      )}
    </>
  );
}

export default function TopAdsTab({ workspaceId, filters }: MetricsTabProps) {
  return (
    <TopAdsBoundary workspaceId={workspaceId} filters={filters}>
      {(ads) => (
        <SelectableAds workspaceId={workspaceId} filters={filters} ads={ads} />
      )}
    </TopAdsBoundary>
  );
}
