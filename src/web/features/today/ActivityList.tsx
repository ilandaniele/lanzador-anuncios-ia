import { Link } from "react-router";
import type { AuditEntryDto } from "../../../shared/schemas/audit";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { actionLabel } from "../history/audit-model";
import { BulletinSection } from "./BulletinSection";

const whenFormat = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

type ActivityListProps = {
  workspaceId: string;
  entries: AuditEntryDto[];
  className?: string;
};

export function ActivityList({
  workspaceId,
  entries,
  className,
}: ActivityListProps) {
  return (
    <BulletinSection
      title={t("bulletin.activity.title")}
      className={className}
      aside={
        <Link
          to={workspacePath(workspaceId, "historial")}
          className="text-primary underline underline-offset-2"
        >
          {t("bulletin.activity.viewAll")}
        </Link>
      }
    >
      {entries.length === 0 ? (
        <p className="py-3 text-ink-muted">{t("bulletin.activity.empty")}</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {entries.map((entry) => (
            <li key={entry.id} className="flex gap-3 py-2">
              <time
                dateTime={entry.createdAt}
                className="w-28 shrink-0 text-sm whitespace-nowrap tabular-nums text-ink-muted"
              >
                {whenFormat.format(new Date(entry.createdAt))}
              </time>
              <p className="min-w-0 flex-1">
                <span className="font-medium">{actionLabel(entry.action)}</span>
                {entry.objectName && ` · ${entry.objectName}`}
                <span className="block text-sm text-ink-muted">
                  {entry.actorEmail ??
                    t(`history.audit.origin.${entry.origin}`)}
                  {entry.result === "error" && (
                    <span className="text-loss">
                      {" · "}
                      {t("bulletin.activity.failed")}
                    </span>
                  )}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </BulletinSection>
  );
}
