import type { PlanLineCode } from "../../../../shared/schemas/launch";
import type { TodayAlertDto } from "../../../../shared/schemas/today";

type AlertCode = NonNullable<TodayAlertDto["code"]>;

const planLines: Record<PlanLineCode, string> = {
  ACCOUNT_NOT_ELIGIBLE: "The ad account is not active",
  ACCOUNT_NOT_USD: "The ad account does not operate in USD",
  BID_AMOUNT_REQUIRED: "The target cost amount is missing",
  BUDGET_CAP: "The budget exceeds the workspace cap",
  BUDGET_REQUIRED: "The daily budget is missing",
  CAMPAIGN_NOT_ACTIVE:
    "The chosen campaign is paused: the ads will not run until you activate it in Meta",
  CAMPAIGN_REQUIRED: "Choose the existing campaign",
  CLONE_OTHER_PAGE: "Uses a post from another page",
  CLONE_SOURCE_REQUIRED: "{adName}: The source post is missing",
  CREATIVE_NOT_FOUND: "{adName}: The creative does not exist",
  CREATIVE_NOT_READY: "{adName}: The creative is not finished",
  CREATIVE_REQUIRED: "{adName}: The creative is missing",
  DUPLICATE_AD_NAME: "{adName}: Two ads can't share the same name",
  HORIZONTAL_VIDEO:
    "{adName}: The video is horizontal and will show with borders",
  LANDING_ERROR: "The product landing page is not responding",
  MEDIA_KIND_REQUIRED: "{adName}: The media type is missing",
  MEDIA_NOT_IN_ACCOUNT: "{adName}: Upload it again for this account",
  MIXED_MEDIA: "Do not mix videos and images in the same ad set",
  NOT_CBO: "The chosen campaign has no campaign budget",
  NO_REFERENCE_ADSET: "The chosen campaign has no reference ad set",
  TOO_MANY_ITEMS: "The plan allows up to {max} ads per launch",
  TOO_MANY_PER_ADSET:
    "More than {max} ads in one ad set can slow down learning",
  VIDEO_THUMBNAIL_MISSING: "{adName}: The video has no thumbnail yet",
};

const alerts: Record<AlertCode, string> = {
  reconnect_required: "Reconnect {name}: the Meta connection expired",
  token_expiring: "The access for {name} expires on {date}",
  token_expired: "The access for {name} expired on {date}",
  account_problem: "The account {name} has problems (status {status})",
  ads_rejected_one: "{count} rejected ad in {name}",
  ads_rejected_many: "{count} rejected ads in {name}",
  launch_failed: "The launch {name} failed",
  launch_with_errors: "The launch {name} finished with errors",
};

const accountStatuses = {
  "account_problem.2": "The account {name} is disabled by Meta",
  "account_problem.3": "The account {name} has a pending payment with Meta",
  "account_problem.7": "The account {name} is under Meta risk review",
  "account_problem.8": "The account {name} has a balance pending settlement",
  "account_problem.9": "The account {name} is in a payment grace period",
  "account_problem.100": "The account {name} is about to close",
  "account_problem.101": "The account {name} is closed",
  "account_problem.202": "The account {name} is closed",
};

const checks = {
  CAMPAIGN_PAUSED: "The campaign is paused",
  BUDGET_MATCH: "The daily budget matches the draft",
  ADSET_PAUSED: "The ad set is paused",
  START_TIME: "The start date is the expected one",
  BID: "The bid matches the strategy",
  COUNTRIES: "The countries match the draft",
  PIXEL: "The pixel is the chosen one",
  EVENT: "The conversion event is Purchase",
  OPT_GOAL: "The optimization is for conversions",
  AD_COUNT: "All the ads were created",
  LINK: "All the ads lead to the product",
  LANDING_UP: "The landing page responds",
  PAGE: "All the ads use the chosen page",
  INSTAGRAM: "All the ads use the chosen Instagram account",
  TEXTS: "The texts match the draft",
  ADS_PAUSED_NO_ISSUES: "The ads are paused and have no issues",
  ENHANCEMENTS_OFF: "The Advantage+ automatic enhancements are off",
  VIDEO_READY: "The videos are processed",
};

export const serverTextEn: Record<string, string> = {
  ...planLines,
  ...alerts,
  ...accountStatuses,
  ...checks,
};

export const itemErrorTextEn: Record<string, string> = {
  CREATIVE_NOT_READY: "The creative is not finished",
  MEDIA_NOT_IN_ACCOUNT: "Upload it again for this account",
  META_RECONNECT_REQUIRED: "The Meta connection expired. Reconnect it.",
};
