import { useState } from "react";
import { useSearchParams } from "react-router";
import {
  LAUNCH_OUTCOMES,
  type LaunchListItemDto,
} from "../../../shared/schemas/launch";
import { LoadMoreButton } from "../../features/admin/LoadMoreButton";
import { ActivateFromHistory } from "../../features/history/ActivateFromHistory";
import { LaunchFilters } from "../../features/history/LaunchFilters";
import { LaunchesTable } from "../../features/history/LaunchesTable";
import {
  useLaunchHistory,
  type LaunchFilters as Filters,
} from "../../features/history/use-history";
import { t } from "../../i18n/es-AR";

const OUTCOME_PARAM = "resultado";
const SEARCH_PARAM = "q";

const emptyMessage = ({ outcome, q }: Filters) => {
  if (q) return t("catalog.history.emptySearch");
  if (outcome === "ok") return t("catalog.history.emptyOk");
  if (outcome === "failed") return t("catalog.history.emptyFailed");
  return t("history.launches.empty");
};

export function LaunchesTab({ workspaceId }: { workspaceId: string }) {
  const [params, setParams] = useSearchParams();
  const outcomeParam = params.get(OUTCOME_PARAM);
  const filters: Filters = {
    outcome: LAUNCH_OUTCOMES.find((outcome) => outcome === outcomeParam) ?? "",
    q: params.get(SEARCH_PARAM) ?? "",
  };
  const launches = useLaunchHistory(workspaceId, filters);
  const [activating, setActivating] = useState<LaunchListItemDto | null>(null);

  function changeFilters({ outcome, q }: Filters) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [name, value] of [
          [OUTCOME_PARAM, outcome],
          [SEARCH_PARAM, q],
        ] as const) {
          if (value) next.set(name, value);
          else next.delete(name);
        }
        return next;
      },
      { replace: true },
    );
  }

  return (
    <>
      <LaunchFilters filters={filters} onChange={changeFilters} />
      <LaunchesTable
        workspaceId={workspaceId}
        launches={launches.data?.pages.flatMap((page) => page.data) ?? []}
        loading={launches.isPending}
        error={launches.isError}
        onRetry={() => void launches.refetch()}
        onActivate={setActivating}
        empty={emptyMessage(filters)}
      />
      {launches.hasNextPage && (
        <LoadMoreButton
          loading={launches.isFetchingNextPage}
          onClick={() => void launches.fetchNextPage()}
        />
      )}
      {activating && (
        <ActivateFromHistory
          workspaceId={workspaceId}
          launch={activating}
          onClose={() => setActivating(null)}
        />
      )}
    </>
  );
}
