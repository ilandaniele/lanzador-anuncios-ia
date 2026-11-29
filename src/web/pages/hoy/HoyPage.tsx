import { useParams } from "react-router";
import { Button } from "../../components/Button";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { ToastProvider } from "../../components/Toast";
import { bulletinSummary } from "../../features/today/summary";
import { TodayBody } from "../../features/today/TodayBody";
import { TodayHeader } from "../../features/today/TodayHeader";
import { useToday } from "../../features/today/use-today";
import { t } from "../../i18n/es-AR";

function SkeletonSection({ rows }: { rows: number }) {
  return (
    <div className="grid gap-3">
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: rows }, (_, row) => (
        <Skeleton key={row} className="h-12" />
      ))}
    </div>
  );
}

function TodaySkeleton() {
  return (
    <SkeletonRegion label={t("common.loading")} className="grid gap-8">
      <SkeletonSection rows={1} />
      <SkeletonSection rows={3} />
      <SkeletonSection rows={3} />
      <div className="grid gap-8 lg:grid-cols-2">
        <SkeletonSection rows={3} />
        <SkeletonSection rows={3} />
      </div>
    </SkeletonRegion>
  );
}

function HoyContent({ workspaceId }: { workspaceId: string }) {
  const today = useToday(workspaceId);

  return (
    <main>
      <TodayHeader
        workspaceId={workspaceId}
        updatedAt={today.data?.updatedAt}
        stale={today.data?.stale ?? false}
        summary={today.data ? bulletinSummary(today.data) : null}
      />
      {today.isError && (
        <div role="alert" className="flex items-center gap-3">
          <p className="text-loss">{t("hoy.loadFailed")}</p>
          <Button variant="secondary" onClick={() => void today.refetch()}>
            {t("errors.retry")}
          </Button>
        </div>
      )}
      {today.data ? (
        <TodayBody workspaceId={workspaceId} today={today.data} />
      ) : (
        !today.isError && <TodaySkeleton />
      )}
    </main>
  );
}

export default function HoyPage() {
  const { workspaceId = "" } = useParams();
  return (
    <ToastProvider>
      <HoyContent workspaceId={workspaceId} />
    </ToastProvider>
  );
}
