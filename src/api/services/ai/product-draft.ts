import { COPY_LIMITS } from "../../../shared/constants";
import {
  type ProductDraft,
  productDraftSchema,
} from "../../../shared/schemas/products";
import type { Env } from "../../env";
import { resolveAiProvider } from "../../integrations/ai/resolve-provider";
import type { AiProvider } from "../../integrations/ai/provider";
import { AppError } from "../../lib/errors";
import { logEvent } from "../../lib/logger";
import type { Scope } from "../../repositories/scope";
import { assertAiBudget, recordAiUsage } from "../ai-budget";
import { readLandingPage } from "../landing-page";
import { exceedsCopyLimits } from "../product-copies";
import {
  buildProductDraftPrompt,
  buildProductDraftRetryPrompt,
  PRODUCT_DRAFT_SYSTEM_PROMPT,
} from "./prompts/product-draft";

const MAX_OUTPUT_TOKENS = 800;

const invalidResponse = () =>
  new AppError(502, "AI_UPSTREAM", { message: "Invalid product draft" });

export const parseProductDraft = (text: string): ProductDraft => {
  const json: unknown = (() => {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  })();
  const parsed = productDraftSchema.safeParse(json);
  if (!parsed.success) throw invalidResponse();
  return parsed.data;
};

const clamp = (text: string, max: number) =>
  text.length > max ? text.slice(0, max).trimEnd() : text;

export const clampToCopyLimits = (draft: ProductDraft): ProductDraft => ({
  ...draft,
  primaryText: clamp(draft.primaryText, COPY_LIMITS.primaryText),
  headline: clamp(draft.headline, COPY_LIMITS.headline),
  description: clamp(draft.description, COPY_LIMITS.description),
});

async function requestDraft(
  env: Env,
  provider: AiProvider,
  scope: Scope,
  prompt: string,
) {
  const { text, usage } = await provider.generateText({
    system: PRODUCT_DRAFT_SYSTEM_PROMPT,
    prompt,
    json: true,
    maxTokens: MAX_OUTPUT_TOKENS,
  });
  await recordAiUsage(env.DB, scope.workspaceId, "copy", usage, {
    userId: scope.userId,
  });
  try {
    return parseProductDraft(text);
  } catch (error) {
    logEvent("warn", "ai.product_draft_invalid_response");
    throw error;
  }
}

export async function draftProductFromLanding(
  env: Env,
  scope: Scope,
  landingUrl: string,
): Promise<ProductDraft> {
  await assertAiBudget(env.DB, env, scope.workspaceId);
  const page = await readLandingPage(landingUrl, fetch, {
    blockedHosts: [new URL(env.APP_ORIGIN).hostname],
  });

  const provider = resolveAiProvider(env);
  const prompt = buildProductDraftPrompt({
    landingUrl: page.finalUrl,
    text: page.text,
  });
  let draft = await requestDraft(env, provider, scope, prompt);
  if (exceedsCopyLimits(draft)) {
    draft = await requestDraft(
      env,
      provider,
      scope,
      buildProductDraftRetryPrompt(prompt),
    );
  }
  return clampToCopyLimits(draft);
}
