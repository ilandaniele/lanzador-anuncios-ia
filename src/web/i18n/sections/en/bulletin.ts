import type { bulletinText } from "../bulletin";
import type { Translated } from "../../shape";

export const bulletinTextEn: Translated<typeof bulletinText> = {
  title: "Today's briefing",
  summary: {
    calm: "No alerts or pending recommendations.",
    alertOne: "1 alert",
    alertMany: "alerts",
    proposalOne: "1 recommendation",
    proposalMany: "recommendations",
    toReview: "to review.",
    and: "and",
    spendIn: "Spend in",
    spendEqual: "same as yesterday",
    spendNoBaseline: "no spend yesterday to compare",
    spendVsYesterday: "vs yesterday",
    spendNone: "No spend yet today.",
  },
  kpi: {
    title: "Overview",
    empty: "No spend yet today. When Meta reports it, you'll see it here.",
    yesterday: "Yesterday:",
  },
  actions: {
    title: "What to do now",
    configure: "Configure rules",
    empty: "No alerts or recommendations: Autopilot runs every morning.",
    viewInMeta: "View in Meta",
    morePending: "View all in Autopilot",
    alertError: "Error",
    alertWarn: "Warning",
  },
  stations: {
    title: "Stations",
    empty: "Connect an ad account to see its stations.",
    noBusiness: "No Business Manager",
    accountOne: "ad account",
    accountMany: "ad accounts",
    shareOf: "of total spend in",
    spend: "Spend",
    purchases: "Purchases",
    cpa: "CPA",
    roas: "ROAS",
  },
  activity: {
    title: "Recent activity",
    empty: "No activity yet. Every action on Meta is logged here.",
    viewAll: "View all",
    failed: "failed",
  },
};
