import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { RangePreset } from "../../../shared/insight-range";
import type {
  AccountingResponse,
  AccountingSettings,
  AccountingSettingsDto,
} from "../../../shared/schemas/accounting";
import { apiFetch } from "../../lib/api";
import { qk } from "../../lib/query-keys";

const accountingApi = (workspaceId: string) =>
  `/api/w/${workspaceId}/accounting`;

export function useAccounting(workspaceId: string, range: RangePreset) {
  const search = `range=${range}`;
  return useQuery({
    queryKey: qk.accounting(workspaceId, search),
    placeholderData: keepPreviousData,
    queryFn: () =>
      apiFetch<AccountingResponse>(`${accountingApi(workspaceId)}?${search}`),
  });
}

export const useAccountingSettings = (workspaceId: string) =>
  useQuery({
    queryKey: qk.accountingSettings(workspaceId),
    queryFn: () =>
      apiFetch<AccountingSettingsDto>(`${accountingApi(workspaceId)}/settings`),
  });

export function useSaveAccountingSettings(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: AccountingSettings) =>
      apiFetch<AccountingSettingsDto>(
        `${accountingApi(workspaceId)}/settings`,
        {
          method: "PUT",
          body: settings,
        },
      ),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["accounting", workspaceId] }),
  });
}
