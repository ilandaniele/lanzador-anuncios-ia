const RELOADED_AT_KEY = "page-load-reloaded-at";
const RELOAD_COOLDOWN_MS = 30_000;

export class PageLoadError extends Error {
  constructor(cause: unknown) {
    super(cause instanceof Error ? cause.message : String(cause), { cause });
    this.name = "PageLoadError";
  }
}

export async function loadPage<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (error) {
    throw new PageLoadError(error);
  }
}

function reloadedRecently(): boolean {
  try {
    const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY));
    return Date.now() - reloadedAt < RELOAD_COOLDOWN_MS;
  } catch {
    return true;
  }
}

export const shouldReloadForNewVersion = (error: unknown): boolean =>
  error instanceof PageLoadError && navigator.onLine && !reloadedRecently();

export function reloadForNewVersion() {
  sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
  window.location.reload();
}
