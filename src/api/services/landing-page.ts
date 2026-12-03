import { AppError } from "../lib/errors";
import { extractLandingText, type LandingText } from "../lib/landing-text";
import { safeFetch, type SafeFetchOptions } from "../lib/safe-fetch";

const MAX_HTML_BYTES = 500 * 1024;
const HTML_CONTENT_TYPE = /^(text\/html|application\/xhtml\+xml)\b/i;

export type LandingPage = { finalUrl: string; text: LandingText };

const unreadable = (reason: string) =>
  new AppError(422, "LANDING_UNREADABLE", { details: { reason } });

async function readCappedText(response: Response, maxBytes: number) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let text = "";
  let receivedBytes = 0;
  try {
    while (receivedBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      receivedBytes += value.byteLength;
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    throw unreadable("network");
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return text;
}

export async function readLandingPage(
  landingUrl: string,
  fetchImpl: typeof fetch,
  options: SafeFetchOptions,
): Promise<LandingPage> {
  const result = await safeFetch(landingUrl, fetchImpl, options);
  if ("error" in result) throw unreadable(result.error);

  const { response, finalUrl } = result;
  const isHtml = HTML_CONTENT_TYPE.test(
    response.headers.get("Content-Type") ?? "",
  );
  if (!response.ok || !isHtml) {
    await response.body?.cancel().catch(() => undefined);
    throw unreadable(response.ok ? "not_html" : `http_${response.status}`);
  }

  const html = await readCappedText(response, MAX_HTML_BYTES);
  return { finalUrl, text: extractLandingText(html) };
}
