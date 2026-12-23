import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const settingsEn: Translated<(typeof esAR)["settings"]> = {
  general: "General",
  account: "Account",
  members: "Members",
  connections: "Connections",
  danger: "Danger zone",
  billing: "Billing",
  ai: "AI",
  glossary: "Glossary",
  navLabel: "Settings sections",
  forbidden: "You don't have permission to view this section.",
};

export const billingEn: Translated<(typeof esAR)["billing"]> = {
  title: "Billing",
  currentPlan: "Current plan: {plan}",
  freePlan: "Free Beta plan. You don't have to pay anything.",
  trialDaysLeft: "You have {days} days of trial left.",
  trialEnded: "Your free trial has ended.",
  status: {
    pending: "Payment pending",
    authorized: "Subscription active",
    paused: "Subscription paused",
    cancelled: "Subscription canceled",
  },
  paidUntil: "Access until {date}.",
  perMonth: "{price} per month",
  limits: "Up to {members} members and {adAccounts} ad accounts",
  subscribe: "Subscribe to {plan}",
  cancel: "Cancel subscription",
  cancelConfirm: "Cancel the subscription? You won't be charged again.",
  cancelled: "Subscription canceled.",
  redirecting: "Taking you to Mercado Pago…",
  error: "We couldn't connect to Mercado Pago. Try again in a while.",
  alreadyActive:
    "You already have an active subscription. Cancel it to change plans.",
  cancelAtProvider: "Cancel the subscription from the Impultienda email.",
  paywall: {
    title: "This workspace needs a subscription",
    ownerBody: "Choose a plan to keep using Lanzador.",
    askOwner: "Ask the workspace owner to activate a subscription.",
    goHome: "Go to my workspaces",
  },
};

export const aiSettingsEn: Translated<(typeof esAR)["aiSettings"]> = {
  loadError: "We couldn't load AI usage",
  today: "AI credits today",
  month: "this month",
  of: "of",
};

export const workspaceSettingsEn: Translated<
  (typeof esAR)["workspaceSettings"]
> = {
  groupWorkspace: "Workspace",
  name: "Workspace name",
  nameRequired: "Enter a name",
  timezone: "Time zone",
  currency: "Reference currency",
  groupLimits: "Limits",
  maxBudget: "Budget cap per campaign",
  maxBudgetInvalid: "Enter an amount greater than zero",
  groupAds: "Ads",
  advantage: "Allow Advantage+ creative enhancements",
  advantageHint:
    "Meta may touch up your creatives (crops, brightness, text). Leave it off if you want them to look exactly as you uploaded them.",
  groupTemplates: "Naming templates",
  templateCampaign: "Campaign",
  templateAdset: "Ad set",
  templateAd: "Ad",
  templateRequired: "Enter a template",
  save: "Save changes",
  saved: "Changes saved",
  loadError: "We couldn't load the settings",
};

export const accountEn: Translated<(typeof esAR)["account"]> = {
  theme: "Theme",
  language: "Language (Idioma)",
  sessions: "Sessions",
  logout: "Sign out",
  logoutAll: "Sign out of all sessions",
  logoutAllConsequence:
    "You'll be signed out on all devices, including this one. To sign back in you'll need a new link by email.",
};

export const dangerEn: Translated<(typeof esAR)["danger"]> = {
  description:
    "The workspace is deleted along with its launches, creatives and members. It's permanently purged after 7 days. Nothing changes in Meta: your campaigns and accounts stay as they are.",
  delete: "Delete workspace",
  receiptWorkspace: "Workspace",
  errorConfirmMismatch: "The name doesn't match. Type it exactly.",
};
