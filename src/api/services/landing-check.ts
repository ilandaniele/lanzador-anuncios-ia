import type { CheckLandingResponse } from "../../shared/schemas/products";
import { safeFetch, type SafeFetchOptions } from "../lib/safe-fetch";
import { now } from "../lib/time";

const SOFT_STATUSES = new Set([401, 403, 429]);

const classify = (httpStatus: number) => {
  if (httpStatus < 400) return "ok";
  return SOFT_STATUSES.has(httpStatus) ? "soft_ok" : "error";
};

export async function checkLanding(
  landingUrl: string,
  fetchImpl: typeof fetch = fetch,
  options: SafeFetchOptions = {},
): Promise<CheckLandingResponse> {
  const startedAt = now();
  const result = await safeFetch(landingUrl, fetchImpl, options);

  if ("error" in result) {
    return {
      status: "error",
      httpStatus: null,
      finalUrl: result.finalUrl,
      ms: now() - startedAt,
      error: result.error,
    };
  }

  const { response, finalUrl } = result;
  await response.body?.cancel().catch(() => undefined);
  const status = classify(response.status);
  return {
    status,
    httpStatus: response.status,
    finalUrl,
    ms: now() - startedAt,
    ...(status === "error" ? { error: `http_${response.status}` } : {}),
  };
}
