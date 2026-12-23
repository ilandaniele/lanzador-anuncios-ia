import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const notFoundEn: Translated<(typeof esAR)["notFound"]> = {
  title: "We couldn't find this page",
  body: "The link is wrong or you don't have access.",
  home: "Back to home",
};

export const errorsEn: Translated<(typeof esAR)["errors"]> = {
  generic: "Something went wrong. Try again.",
  retry: "Retry",
  reload: "Reload the page",
};

export const commonEn: Translated<(typeof esAR)["common"]> = {
  cancel: "Cancel",
  close: "Close",
  required: "(required)",
  working: "Working…",
  loading: "Loading",
};

export const fieldEn: Translated<(typeof esAR)["field"]> = {
  limitExceeded: "You went over the recommended limit",
};

export const chipEn: Translated<(typeof esAR)["chip"]> = { remove: "Remove" };

export const comboboxEn: Translated<(typeof esAR)["combobox"]> = {
  empty: "No results",
  loading: "Loading options",
  error: "We couldn't load the options",
};

export const dialogEn: Translated<(typeof esAR)["dialog"]> = {
  typeToConfirm: "Type the exact name to confirm",
};

export const tableEn: Translated<(typeof esAR)["table"]> = {
  empty: "No data to show",
};

export const toastEn: Translated<(typeof esAR)["toast"]> = {
  region: "Notifications",
  undo: "Undo",
};
