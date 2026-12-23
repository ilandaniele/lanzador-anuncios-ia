import {
  TODAY_ALERT_KINDS,
  TODAY_ALERT_SEVERITIES,
  type TodayAlertDto,
} from "../../../shared/schemas/today";
import type { TodayRows } from "../../repositories/today";
import { isEligibleAccountStatus } from "../launch/account-check";
import { accountProblemText } from "./account-status";
import type { AccountView } from "./insights";

const REJECTED_STATUS = "DISAPPROVED";

const toIso = (at: number) => new Date(at).toISOString();

const isoDay = (at: number) => toIso(at).slice(0, 10);

const connectionName = ({ businessName }: { businessName: string | null }) =>
  businessName ?? "Meta";

function connectionAlerts(
  connections: TodayRows["connections"],
  at: number,
): TodayAlertDto[] {
  return connections.map((connection): TodayAlertDto => {
    const name = connectionName(connection);
    if (connection.status === "reconnect_required") {
      return {
        kind: "reconnect_required",
        severity: "error",
        code: "reconnect_required",
        text: `Reconectá ${name}: la conexión con Meta venció`,
        params: { name },
        objectId: connection.id,
      };
    }
    const expiresAt = connection.tokenExpiresAt ?? at;
    const lapsed = expiresAt <= at;
    return {
      kind: "token_expiring",
      severity: "warn",
      code: lapsed ? "token_expired" : "token_expiring",
      text: `El acceso de ${name} ${lapsed ? "venció" : "vence"} el ${isoDay(expiresAt)}`,
      params: { name, date: toIso(expiresAt) },
      objectId: connection.id,
    };
  });
}

const accountProblem = ({ account, health }: AccountView): TodayAlertDto[] =>
  health && !isEligibleAccountStatus(health.accountStatus)
    ? [
        {
          kind: "account_problem",
          severity: "error",
          code: "account_problem",
          text: accountProblemText(account.name, health.accountStatus),
          params: { name: account.name, status: health.accountStatus },
          objectId: account.id,
        },
      ]
    : [];

function rejectedAds({ account, issues }: AccountView): TodayAlertDto[] {
  const rejected = issues.filter(
    ({ effectiveStatus }) => effectiveStatus === REJECTED_STATUS,
  ).length;
  if (rejected === 0) return [];
  return [
    {
      kind: "ads_rejected",
      severity: "error",
      code: rejected === 1 ? "ads_rejected_one" : "ads_rejected_many",
      text: `${rejected} ${rejected === 1 ? "anuncio rechazado" : "anuncios rechazados"} en ${account.name}`,
      params: { count: rejected, name: account.name },
      objectId: account.id,
    },
  ];
}

const accountAlerts = (views: AccountView[]) =>
  views.flatMap((view) => [...accountProblem(view), ...rejectedAds(view)]);

const launchAlerts = (launchErrors: TodayRows["launchErrors"]) =>
  launchErrors.map(({ id, status, campaignName }): TodayAlertDto => {
    const failed = status === "failed";
    const name = campaignName ?? id;
    return {
      kind: "launch_failed",
      severity: failed ? "error" : "warn",
      code: failed ? "launch_failed" : "launch_with_errors",
      text: failed
        ? `El lanzamiento ${name} falló`
        : `El lanzamiento ${name} terminó con errores`,
      params: { name },
      objectId: id,
    };
  });

const rank = ({ severity, kind }: TodayAlertDto) =>
  TODAY_ALERT_SEVERITIES.indexOf(severity) * TODAY_ALERT_KINDS.length +
  TODAY_ALERT_KINDS.indexOf(kind);

export const buildAlerts = (
  { connections, launchErrors }: TodayRows,
  views: AccountView[],
  at: number,
): TodayAlertDto[] =>
  [
    ...connectionAlerts(connections, at),
    ...accountAlerts(views),
    ...launchAlerts(launchErrors),
  ].sort((a, b) => rank(a) - rank(b));
