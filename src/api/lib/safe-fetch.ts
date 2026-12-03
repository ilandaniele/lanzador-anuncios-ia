import { parseSafeUrl } from "./safe-url";

const MAX_REDIRECTS = 5;
const DEFAULT_TIMEOUT_MS = 10_000;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export interface SafeFetchOptions {
  timeoutMs?: number;
  blockedHosts?: readonly string[];
}

export type SafeFetchResult =
  | { response: Response; finalUrl: string }
  | { error: string; finalUrl: string };

const discardBody = (response: Response) =>
  response.body?.cancel().catch(() => undefined);

export async function safeFetch(
  startUrl: string,
  fetchImpl: typeof fetch = fetch,
  { timeoutMs = DEFAULT_TIMEOUT_MS, blockedHosts }: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const signal = AbortSignal.timeout(timeoutMs);
  let finalUrl = startUrl;
  let target = startUrl;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const safe = parseSafeUrl(target, { base: finalUrl, blockedHosts });
    if ("rejection" in safe) return { error: safe.rejection, finalUrl };
    finalUrl = safe.url.href;

    let response: Response;
    try {
      response = await fetchImpl(finalUrl, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": BROWSER_USER_AGENT, Accept: "text/html,*/*" },
        signal,
      });
    } catch {
      return { error: signal.aborted ? "timeout" : "network", finalUrl };
    }

    const location = response.headers.get("Location");
    if (!REDIRECT_STATUSES.has(response.status) || !location) {
      return { response, finalUrl };
    }
    await discardBody(response);
    target = location;
  }
  return { error: "too_many_redirects", finalUrl };
}
