import { Link } from "react-router";
import type { ConnectionDto } from "../../shared/schemas/meta-connections";
import { AlertGrade, type Grade } from "../components/AlertGrade";
import { focusRing } from "../components/classes";
import type { StatusTone } from "../components/Chip";
import { Skeleton } from "../components/Skeleton";
import { connectionStatus } from "../features/meta/connection-status";
import { useConnections } from "../features/meta/use-meta-connections";
import { t } from "../i18n/es-AR";
import { workspacePath } from "./nav-items";

const TONE_SEVERITY: Record<StatusTone, number> = {
  ready: 0,
  progress: 0,
  paused: 0,
  draft: 0,
  warn: 1,
  error: 2,
};

const TONE_GRADE: Record<StatusTone, Grade> = {
  ready: "ok",
  progress: "ok",
  paused: "ok",
  draft: "ok",
  warn: "watch",
  error: "severe",
};

function worstStatus(connections: ConnectionDto[]) {
  return connections
    .map((connection) => connectionStatus(connection))
    .reduce((worst, status) =>
      TONE_SEVERITY[status.tone] > TONE_SEVERITY[worst.tone] ? status : worst,
    );
}

const pillClass = `flex min-h-10 items-center gap-2 rounded-xs text-sm transition-transform duration-fast ease-out active:scale-[0.97] ${focusRing}`;

export function MetaStatusPill({ workspaceId }: { workspaceId: string }) {
  const connections = useConnections(workspaceId);
  const connectionsPath = `${workspacePath(workspaceId, "ajustes")}/conexiones`;

  if (connections.isError) return null;
  if (!connections.data) return <Skeleton className="h-6 w-28" />;

  if (connections.data.length === 0)
    return (
      <Link
        to={connectionsPath}
        className={`${pillClass} text-ink-muted hover-fine:text-ink underline underline-offset-4`}
      >
        {t("shell.metaStatus.connect")}
      </Link>
    );

  const status = worstStatus(connections.data);
  return (
    <Link
      to={connectionsPath}
      aria-label={`${t("shell.metaStatus.label")}: ${status.label}`}
      className={`${pillClass} text-ink-muted hover-fine:text-ink`}
    >
      <span className="hidden sm:inline">{t("shell.metaStatus.name")}</span>
      <AlertGrade grade={TONE_GRADE[status.tone]} label={status.label} />
    </Link>
  );
}
