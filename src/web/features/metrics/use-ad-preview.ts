import { useQuery } from "@tanstack/react-query";
import type { AdPreviewDto } from "../../../shared/schemas/meta-campaigns";
import { apiFetch } from "../../lib/api";
import { qk } from "../../lib/query-keys";

const TRUSTED_PREVIEW_PREFIX = "https://www.facebook.com/";

export const isTrustedPreviewSrc = (src: string) =>
  src.startsWith(TRUSTED_PREVIEW_PREFIX);

export function useAdPreview(
  workspaceId: string,
  adId: string,
  adAccountAssetId: string,
) {
  return useQuery({
    queryKey: qk.adPreview(workspaceId, adId),
    queryFn: () =>
      apiFetch<AdPreviewDto>(
        `/api/w/${workspaceId}/meta/ads/${encodeURIComponent(adId)}/preview?adAccountAssetId=${encodeURIComponent(adAccountAssetId)}`,
      ),
  });
}
