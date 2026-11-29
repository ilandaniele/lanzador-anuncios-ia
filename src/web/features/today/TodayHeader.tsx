import { t } from "../../i18n/es-AR";
import { RefreshControl } from "./RefreshControl";

const timeFormat = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormat = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

type TodayHeaderProps = {
  workspaceId: string;
  updatedAt: string | null | undefined;
  stale: boolean;
  summary: string | null;
};

export function TodayHeader({
  workspaceId,
  updatedAt,
  stale,
  summary,
}: TodayHeaderProps) {
  const today = new Date();
  return (
    <header className="mb-8 border-b border-hairline pb-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("nav.hoy")}</h1>
          <time
            dateTime={today.toISOString()}
            className="text-sm uppercase tracking-wide text-ink-muted"
          >
            {dateFormat.format(today)}
          </time>
        </div>
        <div className="flex items-center gap-3">
          {updatedAt && (
            <p className="text-sm text-ink-muted">
              {t("hoy.updatedAt")} {timeFormat.format(new Date(updatedAt))}
              {stale && ` · ${t("hoy.stale")}`}
            </p>
          )}
          <RefreshControl workspaceId={workspaceId} />
        </div>
      </div>
      {summary && (
        <p className="mt-3 max-w-prose text-lg text-balance">{summary}</p>
      )}
    </header>
  );
}
