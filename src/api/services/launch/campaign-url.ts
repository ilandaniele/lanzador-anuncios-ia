import { adsManagerUrl } from "../../../shared/ads-manager-url";

export function metaCampaignUrl(
  adAccountMetaId: string | null,
  campaignId: string | null,
) {
  return adsManagerUrl(adAccountMetaId, "campaign", campaignId);
}
