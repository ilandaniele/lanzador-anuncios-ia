import { pageTitleClass } from "../../components/classes";
import { Skeleton } from "../../components/Skeleton";
import { locale } from "../../i18n/language";
import { t } from "../../i18n/text";
import { RunNowButton } from "./RunNowButton";
import { useCanDecide } from "./use-can-decide";
import { useLastPilotRun } from "./use-pilot-run";

const formatRunTime = (startedAt: string) =>
  new Date(startedAt).toLocaleString(locale, {
    dateStyle: "short",
    timeStyle: "short",
  });

export function PilotHeader({ workspaceId }: { workspaceId: string }) {
  const canRun = useCanDecide(workspaceId);
  const lastRun = useLastPilotRun(workspaceId);
  const run = lastRun.data;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 id="piloto-titulo" className={pageTitleClass}>
          {t("pilot.title")}
        </h1>
        {lastRun.isSuccess && (
          <p className="text-ink-muted">
            {run
              ? `${t("pilot.lastRun")}: ${formatRunTime(run.startedAt)}`
              : t("pilot.noRuns")}
          </p>
        )}
        {run?.accountsSkipped && (
          <p
            role="status"
            className="mt-2 max-w-prose rounded-sm bg-warn-soft px-3 py-2 text-warn"
          >
            {t("pilot.accountsSkipped")}
          </p>
        )}
      </div>
      {canRun &&
        (lastRun.isPending ? (
          <Skeleton className="h-10 w-40" />
        ) : (
          <RunNowButton
            key={run?.id}
            workspaceId={workspaceId}
            lastRunAt={run ? Date.parse(run.startedAt) : null}
          />
        ))}
    </div>
  );
}
