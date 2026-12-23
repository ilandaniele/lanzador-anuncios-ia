import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const hoyEn: Translated<(typeof esAR)["hoy"]> = {
  emptyBody: "You haven't launched anything yet. Set up your first launch.",
  newLaunch: "New launch",
  updatedAt: "Data as of",
  refresh: "Refresh",
  refreshIn: "Refresh in",
  refreshFailed: "We couldn't refresh. Try again in a minute.",
  loadFailed: "We couldn't load Today.",
  stale: "The data may be out of date.",
  reconnectMeta: "Reconnect Meta",
  viewAccounts: "View accounts",
  viewRejectedAds: "View rejected ads",
  viewLaunch: "View launch",
  proposalAction: {
    pause: "Pause",
    scale: "Scale",
    duplicate: "Duplicate",
  },
  launchesTitle: "Latest launches",
  launchesEmpty: "No launches yet.",
  launchUntitled: "Untitled",
  activateLoadFailed: "We couldn't load the launch. Try again.",
};
