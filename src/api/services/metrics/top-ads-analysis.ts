import {
  ANALYSIS_ADS_MAX,
  type AnalyzeTopAdsRequest,
  type TopAdsAnalysisDto,
} from "../../../shared/schemas/metrics";
import type { Env } from "../../env";
import { AppError } from "../../lib/errors";
import { now } from "../../lib/time";
import type { Scope } from "../../repositories/scope";
import { analyzeAds } from "../ai/ads-analysis";
import { creativesByAd, selectTopAdRows } from "./top-ads";

export async function analyzeTopAds(
  env: Env,
  scope: Scope,
  { range, minSpendMinor, adIds }: AnalyzeTopAdsRequest,
  at: number = now(),
): Promise<TopAdsAnalysisDto> {
  const chosen = adIds && new Set(adIds);
  const winners = (await selectTopAdRows(env, scope, range, minSpendMinor, at))
    .filter(({ id }) => !chosen || chosen.has(id))
    .slice(0, ANALYSIS_ADS_MAX);
  if (winners.length === 0) throw new AppError(422, "NO_WINNERS");

  const creatives = await creativesByAd(env, scope, winners);
  return analyzeAds(
    env,
    scope,
    winners.map((row) => ({
      adId: row.id,
      name: row.name,
      currency: row.currency,
      spendMinor: row.spendMinor,
      roas: row.roas,
      purchases: row.purchases,
      cpaMinor: row.cpaMinor,
      body: creatives.get(row.id)?.body ?? null,
      title: creatives.get(row.id)?.title ?? null,
    })),
  );
}
