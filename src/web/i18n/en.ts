import type { esAR } from "./es-AR";
import { accountingTextEn } from "./sections/en/accounting";
import { adminEn, adminErrorsEn, adminUsageEn } from "./sections/en/admin";
import {
  chatEn,
  layoutEn,
  navEn,
  rolesEn,
  themeEn,
} from "./sections/en/app-shell";
import {
  confirmEn,
  invitationEn,
  loginEn,
  onboardingEn,
  reviewerEn,
} from "./sections/en/auth";
import { bulletinTextEn } from "./sections/en/bulletin";
import { catalogTextEn } from "./sections/en/catalog";
import {
  chipEn,
  comboboxEn,
  commonEn,
  dialogEn,
  errorsEn,
  fieldEn,
  notFoundEn,
  tableEn,
  toastEn,
} from "./sections/en/common";
import { connectionsEn, googleEn } from "./sections/en/connections";
import { copysEn } from "./sections/en/copys";
import { creativesEn, uploadsEn } from "./sections/en/creatives";
import { historyEn } from "./sections/en/history";
import { launchProgressEn } from "./sections/en/launch-progress";
import { launcherEn } from "./sections/en/launcher";
import { membersEn } from "./sections/en/members";
import { metaAssetsTextEn } from "./sections/en/meta-assets";
import { metricsEn } from "./sections/en/metrics";
import { metricsChartsTextEn } from "./sections/en/metrics-charts";
import { pilotEn } from "./sections/en/pilot";
import { productsEn } from "./sections/en/products";
import {
  accountEn,
  aiSettingsEn,
  billingEn,
  dangerEn,
  settingsEn,
  workspaceSettingsEn,
} from "./sections/en/settings";
import { shellTextEn } from "./sections/en/shell";
import { hoyEn } from "./sections/en/today";
import { uiTextEn } from "./sections/en/ui";
import type { Translated } from "./shape";

export const en: Translated<typeof esAR> = {
  nav: navEn,
  layout: layoutEn,
  chat: chatEn,
  theme: themeEn,
  roles: rolesEn,
  hoy: hoyEn,
  login: loginEn,
  reviewer: reviewerEn,
  confirm: confirmEn,
  invitation: invitationEn,
  onboarding: onboardingEn,
  admin: adminEn,
  adminUsage: adminUsageEn,
  adminErrors: adminErrorsEn,
  settings: settingsEn,
  billing: billingEn,
  aiSettings: aiSettingsEn,
  notFound: notFoundEn,
  errors: errorsEn,
  common: commonEn,
  field: fieldEn,
  chip: chipEn,
  combobox: comboboxEn,
  dialog: dialogEn,
  table: tableEn,
  toast: toastEn,
  metrics: metricsEn,
  copys: copysEn,
  products: productsEn,
  members: membersEn,
  workspaceSettings: workspaceSettingsEn,
  account: accountEn,
  danger: dangerEn,
  connections: connectionsEn,
  google: googleEn,
  launcher: launcherEn,
  history: historyEn,
  pilot: pilotEn,
  launchProgress: launchProgressEn,
  uploads: uploadsEn,
  creatives: creativesEn,
  ui: uiTextEn,
  shell: shellTextEn,
  bulletin: bulletinTextEn,
  metaAssets: metaAssetsTextEn,
  metricsCharts: metricsChartsTextEn,
  accounting: accountingTextEn,
  catalog: catalogTextEn,
};
