import { useEffect, useRef } from "react";
import type {
  AnalysisAction,
  TopAdDto,
  TopAdsAnalysisDto,
} from "../../../shared/schemas/metrics";
import { Button } from "../../components/Button";
import { StatusChip, type StatusTone } from "../../components/Chip";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/es-AR";
import { ApiError } from "../../lib/api";
import { budgetExhaustedReason } from "../ai/budget-reason";
import type { TopAdsAnalysisState } from "./use-analyze-top-ads";

const ACTION_TONES: Record<AnalysisAction, StatusTone> = {
  scale: "ready",
  keep: "paused",
  test: "progress",
  pause_review: "warn",
};

type TopAdsAnalysisPanelProps = {
  analysis: TopAdsAnalysisState;
  ads: TopAdDto[];
};

function errorMessage(error: unknown): string {
  const budget = budgetExhaustedReason(error);
  if (budget) return budget;
  if (error instanceof ApiError && error.code === "NO_WINNERS")
    return t("metrics.analysis.noWinners");
  return t("metrics.analysis.failed");
}

function AnalysisResult({
  result,
  ads,
}: {
  result: TopAdsAnalysisDto;
  ads: TopAdDto[];
}) {
  const nameOf = (adId: string | null) =>
    ads.find((ad) => ad.adId === adId)?.name ?? t("metrics.analysis.generalAd");

  return (
    <div className="flex flex-col gap-4">
      <p>{result.summary}</p>
      {result.patterns.length > 0 && (
        <div>
          <h4 className="mb-1 font-semibold">
            {t("metrics.analysis.patterns")}
          </h4>
          <ul className="list-disc space-y-1 pl-5">
            {result.patterns.map((pattern) => (
              <li key={pattern}>{pattern}</li>
            ))}
          </ul>
        </div>
      )}
      {result.recommendations.length > 0 && (
        <div>
          <h4 className="mb-2 font-semibold">
            {t("metrics.analysis.recommendations")}
          </h4>
          <ul className="space-y-3">
            {result.recommendations.map(({ adId, action, text }) => (
              <li key={`${adId}-${action}-${text}`} className="space-y-1">
                <span className="flex flex-wrap items-center gap-2">
                  <StatusChip tone={ACTION_TONES[action]}>
                    {t(`metrics.analysis.action.${action}`)}
                  </StatusChip>
                  <span className="font-medium">{nameOf(adId)}</span>
                </span>
                <p className="text-ink-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AnalysisBody({ analysis, ads }: TopAdsAnalysisPanelProps) {
  if (analysis.isPending)
    return (
      <SkeletonRegion
        label={t("metrics.analysis.loading")}
        className="flex flex-col gap-2"
      >
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </SkeletonRegion>
    );
  if (analysis.isError)
    return (
      <p role="alert" className="text-loss">
        {errorMessage(analysis.error)}
      </p>
    );
  if (analysis.isSuccess)
    return <AnalysisResult result={analysis.data} ads={ads} />;
  return null;
}

export function TopAdsAnalysisPanel({
  analysis,
  ads,
}: TopAdsAnalysisPanelProps) {
  const panel = useRef<HTMLElement>(null);
  const shown = !analysis.isIdle;

  useEffect(() => {
    if (shown) panel.current?.scrollIntoView?.({ block: "nearest" });
  }, [shown]);

  if (!shown) return null;
  return (
    <section
      ref={panel}
      aria-label={t("metrics.analysis.panelLabel")}
      className="mb-4 flex flex-col gap-3 rounded-sm border border-rule-strong bg-surface p-4"
    >
      <header className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold">{t("metrics.analysis.title")}</h3>
        <Button variant="ghost" onClick={analysis.reset}>
          {t("common.close")}
        </Button>
      </header>
      <AnalysisBody analysis={analysis} ads={ads} />
    </section>
  );
}
