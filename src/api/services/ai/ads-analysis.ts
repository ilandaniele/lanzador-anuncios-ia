import { z } from "zod";
import {
  ANALYSIS_ACTIONS,
  ANALYSIS_PATTERNS_MAX,
  ANALYSIS_RECOMMENDATIONS_MAX,
  type TopAdsAnalysisDto,
} from "../../../shared/schemas/metrics";
import type { Env } from "../../env";
import { resolveAiProvider } from "../../integrations/ai/resolve-provider";
import { AppError } from "../../lib/errors";
import { logEvent } from "../../lib/logger";
import type { Scope } from "../../repositories/scope";
import { assertAiBudget, recordAiUsage } from "../ai-budget";
import {
  ADS_ANALYSIS_SYSTEM_PROMPT,
  type AnalysisAd,
  buildAdsAnalysisPrompt,
} from "./prompts/ads-analysis";

const MAX_OUTPUT_TOKENS = 1500;
const TEXT_MAX = 600;

const modelText = z.string().trim().min(1);

const modelAnalysisSchema = z.object({
  summary: modelText,
  patterns: z.array(modelText),
  recommendations: z.array(
    z.object({
      adId: z.string().nullable().catch(null),
      action: z.enum(ANALYSIS_ACTIONS),
      text: modelText,
    }),
  ),
});

const invalidResponse = () =>
  new AppError(502, "AI_UPSTREAM", { message: "Invalid ads analysis" });

const clamp = (text: string) => text.slice(0, TEXT_MAX);

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

export function parseAdsAnalysis(
  text: string,
  sentAdIds: readonly string[],
): TopAdsAnalysisDto {
  const parsed = modelAnalysisSchema.safeParse(parseJson(text));
  if (!parsed.success) throw invalidResponse();
  const known = new Set(sentAdIds);
  return {
    summary: clamp(parsed.data.summary),
    patterns: parsed.data.patterns.slice(0, ANALYSIS_PATTERNS_MAX).map(clamp),
    recommendations: parsed.data.recommendations
      .slice(0, ANALYSIS_RECOMMENDATIONS_MAX)
      .map(({ adId, action, text }) => ({
        adId: adId !== null && known.has(adId) ? adId : null,
        action,
        text: clamp(text),
      })),
  };
}

export async function analyzeAds(
  env: Env,
  scope: Scope,
  ads: AnalysisAd[],
): Promise<TopAdsAnalysisDto> {
  await assertAiBudget(env.DB, env, scope.workspaceId);
  const { text, usage } = await resolveAiProvider(env).generateText({
    system: ADS_ANALYSIS_SYSTEM_PROMPT,
    prompt: buildAdsAnalysisPrompt(ads),
    json: true,
    maxTokens: MAX_OUTPUT_TOKENS,
  });
  await recordAiUsage(env.DB, scope.workspaceId, "pilot", usage, {
    userId: scope.userId,
  });
  try {
    return parseAdsAnalysis(
      text,
      ads.map(({ adId }) => adId),
    );
  } catch (error) {
    logEvent("warn", "ai.ads_analysis_invalid_response", {
      workspaceId: scope.workspaceId,
    });
    throw error;
  }
}
