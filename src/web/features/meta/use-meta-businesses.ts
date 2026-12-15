import { useQuery } from "@tanstack/react-query";
import type {
  MetaBusinessAssetsDto,
  MetaBusinessDto,
} from "../../../shared/schemas/meta-connections";
import { apiFetch } from "../../lib/api";
import { qk } from "../../lib/query-keys";
import { RATE_LIMITED_QUERY } from "./rate-limited-query";
import { metaApi } from "./use-meta-connections";

const connectionApi = (workspaceId: string, connectionId: string) =>
  `${metaApi(workspaceId)}/connections/${connectionId}`;

export const useBusinesses = (workspaceId: string, connectionId: string) =>
  useQuery({
    ...RATE_LIMITED_QUERY,
    queryKey: qk.metaBusinesses(workspaceId, connectionId),
    queryFn: async () =>
      (
        await apiFetch<{ data: MetaBusinessDto[] }>(
          `${connectionApi(workspaceId, connectionId)}/businesses`,
        )
      ).data,
  });

export const useBusinessAssets = (
  workspaceId: string,
  connectionId: string,
  businessId: string,
) =>
  useQuery({
    ...RATE_LIMITED_QUERY,
    queryKey: qk.metaBusinessAssets(workspaceId, connectionId, businessId),
    queryFn: () =>
      apiFetch<MetaBusinessAssetsDto>(
        `${connectionApi(workspaceId, connectionId)}/businesses/${businessId}/assets`,
      ),
  });
