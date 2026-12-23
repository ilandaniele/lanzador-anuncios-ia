(function () {
  const RELOADED_AT_KEY = "page-load-reloaded-at";
  const RELOAD_COOLDOWN_MS = 30_000;
  const RELOAD_DELAY_MS = 1_000;

  function claimReload() {
    try {
      const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY));
      if (Date.now() - reloadedAt < RELOAD_COOLDOWN_MS) return false;
      sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
      return true;
    } catch {
      return false;
    }
  }

  function reloadWhenMainFileIsMissing(event) {
    const isMainFile =
      event.target instanceof HTMLScriptElement &&
      event.target.type === "module";
    if (isMainFile && navigator.onLine && claimReload())
      setTimeout(() => window.location.reload(), RELOAD_DELAY_MS);
  }

  window.addEventListener("error", reloadWhenMainFileIsMissing, true);
})();
