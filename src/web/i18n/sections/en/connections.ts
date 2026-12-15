import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const connectionsEn: Translated<(typeof esAR)["connections"]> = {
  metaTitle: "Meta",
  notConnected:
    "Connect Meta to choose your ad accounts, Pages, Instagram accounts and pixels. Ads are always created paused.",
  notConnectedReadOnly: "Meta isn't connected yet. Ask an admin to connect it.",
  loadError: "We couldn't load the connections",
  testerToggle: "Does Meta say the app isn't available?",
  testerIntro:
    "While the app is in Meta review, only testers can connect. Add yourself with your numeric Facebook ID (you can find it at lookup-id.com).",
  testerId: "Numeric Facebook ID",
  testerSubmit: "Add me as a tester",
  testerDone: "Done. Accept the Meta invitation, then select Connect Meta:",
  errorTesterRejected:
    "Meta rejected that ID. Check that it's the numeric ID of your Facebook account.",
  errorTesterAlreadyRequested:
    "You already requested access. Accept the invitation at developers.facebook.com/requests.",
  connect: "Connect Meta",
  reconnect: "Reconnect",
  chooseAssets: "Choose assets",
  refreshAssets: "Refresh assets",
  assetsRefreshed: "Assets refreshed",
  disconnect: "Disconnect",
  statusActive: "Connected",
  statusReconnect: "Reconnect",
  expiresIn: "Expires in",
  day: "day",
  days: "days",
  expiresOn: "Expires on",
  enabledAccounts: "Enabled accounts",
  noEnabledAccounts: "You haven't enabled any ad accounts yet.",
  connectedOk: "Meta connected. Choose which assets to use.",
  connectFailed: "We couldn't connect Meta.",
  disconnectTitle: "Disconnect Meta",
  receiptBusiness: "Business",
  receiptCreatives: "Creatives that come from the library",
  disconnectConsequence:
    "The creatives stay in Meta. Lanzador loses access and the permission is revoked.",
  disconnected: "Meta disconnected",
  failure: {
    STATE_INVALID: "The connection attempt expired. Try again.",
    META_DENIED:
      "You canceled the permission in Meta. Connect again to continue.",
    TOKEN_EXCHANGE_FAILED: "Meta didn't confirm the connection. Try again.",
    MISSING_PERMISSIONS:
      "Permissions are missing. Accept all the ones Meta asks for and connect again.",
    META_ERROR: "Meta didn't respond properly. Try again in a few minutes.",
    INTERNAL: "Something went wrong while connecting. Try again.",
  },
  errorPlanLimit:
    "Your plan doesn't allow enabling that many ad accounts. Remove some or change plans.",
  errorReconnectRequired: "Meta requires reconnecting. Use Reconnect.",
  errorRateLimited: "Too many attempts. Try again in a few minutes.",
  picker: {
    title: "Choose assets",
    search: "Search assets",
    all: "All",
    of: "of",
    save: "Save",
    saved: "Assets saved",
    loadError: "We couldn't load the assets",
    empty: "No assets yet. Try Refresh assets.",
    noMatches: "No results",
    groups: {
      ad_account: "Ad accounts",
      page: "Pages",
      instagram: "Instagram",
      pixel: "Pixels",
    },
  },
};

export const googleEn: Translated<(typeof esAR)["google"]> = {
  title: "Google",
  notConnected:
    "Connect Google to bring in creatives from Drive. We only read the files you choose.",
  notConnectedReadOnly: "Google isn't connected yet.",
  connect: "Connect Google",
  reconnect: "Reconnect Google",
  reconnectRequired:
    "Google requires reconnecting. Use Reconnect Google to continue.",
  connectedAs: "Connected as",
  loadError: "We couldn't load the Google connection",
  disconnect: "Disconnect",
  disconnectTitle: "Disconnect Google",
  receiptAccount: "Google account",
  disconnectConsequence:
    "Lanzador loses access to your Drive. Creatives already imported stay.",
  disconnected: "Google disconnected",
  connectedOk: "Google connected.",
  connectFailed: "We couldn't connect Google.",
  errorRateLimited:
    "Many imports are in progress. Wait for them to finish and try again.",
  errorPicker: "We couldn't open the Google Drive picker. Try again.",
  failure: {
    STATE_INVALID: "The connection attempt expired. Try again.",
    GOOGLE_DENIED:
      "You canceled the permission in Google. Connect again to continue.",
    TOKEN_EXCHANGE_FAILED: "Google didn't confirm the connection. Try again.",
    MISSING_PERMISSIONS:
      "Permissions are missing. Accept all the ones Google asks for and connect again.",
    INTERNAL: "Something went wrong while connecting. Try again.",
  },
};
