import { useQuery } from "@tanstack/react-query";
import type { PageContentDto } from "../../../shared/schemas/meta-connections";
import { apiFetch } from "../../lib/api";
import { qk } from "../../lib/query-keys";
import { RATE_LIMITED_QUERY } from "./rate-limited-query";
import { metaApi } from "./use-meta-connections";

export const usePageContent = (workspaceId: string, assetId: string) =>
  useQuery({
    ...RATE_LIMITED_QUERY,
    queryKey: qk.metaPageContent(workspaceId, assetId),
    queryFn: () =>
      apiFetch<PageContentDto>(
        `${metaApi(workspaceId)}/pages/${assetId}/content`,
      ),
  });
