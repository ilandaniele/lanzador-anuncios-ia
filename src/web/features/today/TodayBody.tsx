import { Link } from "react-router";
import type { TodayResponse } from "../../../shared/schemas/today";
import { buttonClass } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { ActionList } from "./ActionList";
import { ActivityList } from "./ActivityList";
import { KpiStrip } from "./KpiStrip";
import { LatestLaunches } from "./LatestLaunches";
import { StationList } from "./StationList";
import { totalsByCurrency } from "./totals";

type TodayBodyProps = { workspaceId: string; today: TodayResponse };

export function TodayBody({ workspaceId, today }: TodayBodyProps) {
  const { accounts, alerts, proposals, launches, activity } = today;
  const hasActions = alerts.length > 0 || proposals.pendingCount > 0;
  const isEmpty = accounts.length === 0 && launches.length === 0;

  if (isEmpty)
    return (
      <div className="grid gap-8">
        {hasActions && <ActionList workspaceId={workspaceId} today={today} />}
        <EmptyState
          message={t("hoy.emptyBody")}
          action={
            <Link
              to={workspacePath(workspaceId, "lanzador")}
              className={buttonClass()}
            >
              {t("hoy.newLaunch")}
            </Link>
          }
        />
      </div>
    );

  return (
    <div className="grid gap-8">
      <KpiStrip totals={totalsByCurrency(accounts)} />
      <ActionList workspaceId={workspaceId} today={today} />
      <StationList accounts={accounts} />
      <div className="grid gap-8 lg:grid-cols-2">
        <ActivityList workspaceId={workspaceId} entries={activity} />
        <LatestLaunches workspaceId={workspaceId} launches={launches} />
      </div>
    </div>
  );
}
