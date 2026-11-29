export type AdsManagerLevel = "campaign" | "adset" | "ad";

const ADS_MANAGER_BASE = "https://adsmanager.facebook.com/adsmanager/manage";
const AD_ACCOUNT_PREFIX = "act_";

const LEVEL_TARGETS: Record<
  AdsManagerLevel,
  { path: string; selectedParam: string }
> = {
  campaign: { path: "campaigns", selectedParam: "selected_campaign_ids" },
  adset: { path: "adsets", selectedParam: "selected_adset_ids" },
  ad: { path: "ads", selectedParam: "selected_ad_ids" },
};

export function adsManagerUrl(
  adAccountMetaId: string | null,
  level: AdsManagerLevel,
  objectId: string | null,
) {
  if (!adAccountMetaId || !objectId) return null;
  const { path, selectedParam } = LEVEL_TARGETS[level];
  const params = new URLSearchParams({
    act: adAccountMetaId.replace(AD_ACCOUNT_PREFIX, ""),
    [selectedParam]: objectId,
  });
  return `${ADS_MANAGER_BASE}/${path}?${params}`;
}
