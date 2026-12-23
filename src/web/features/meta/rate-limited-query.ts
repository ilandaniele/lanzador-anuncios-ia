const CONTENT_STALE_MS = 5 * 60_000;

export const RATE_LIMITED_QUERY = {
  staleTime: CONTENT_STALE_MS,
  retry: false,
  refetchOnWindowFocus: false,
} as const;
