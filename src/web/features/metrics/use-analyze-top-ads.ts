import { useMutation } from "@tanstack/react-query";
import {
  ANALYSIS_ADS_MAX,
  type TopAdDto,
  type TopAdsAnalysisDto,
} from "../../../shared/schemas/metrics";
import { ApiError, apiFetch } from "../../lib/api";
import type { MetricsFilters } from "./metrics-filters";

type AnalyzeInput = {
  filters: MetricsFilters;
  ads: TopAdDto[];
};

const rangeBody = ({ range, from, to }: MetricsFilters) =>
  range === "custom" ? { range, from, to } : { range };

export function useAnalyzeTopAds(workspaceId: string) {
  return useMutation<TopAdsAnalysisDto, ApiError, AnalyzeInput>({
    mutationFn: ({ filters, ads }) =>
      apiFetch<TopAdsAnalysisDto>(
        `/api/w/${workspaceId}/metrics/top-ads/analyze`,
        {
          method: "POST",
          body: {
            ...rangeBody(filters),
            adIds: ads.slice(0, ANALYSIS_ADS_MAX).map(({ adId }) => adId),
          },
        },
      ),
  });
}

export type TopAdsAnalysisState = ReturnType<typeof useAnalyzeTopAds>;
