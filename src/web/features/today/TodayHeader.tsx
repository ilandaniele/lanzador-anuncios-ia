import { pageTitleClass } from "../../components/classes";
import { locale } from "../../i18n/language";
import { t } from "../../i18n/text";
import { RefreshControl } from "./RefreshControl";

const timeFormat = new Intl.DateTimeFormat(locale, {
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormat = new Intl.DateTimeFormat(locale, {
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
    <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div>
        <div className={pageTitleClass}>
          <h1 className="inline">{t("nav.hoy")}</h1>
          <span aria-hidden="true">, </span>
          <time dateTime={today.toISOString()}>{dateFormat.format(today)}</time>
        </div>
        {summary && (
          <p className="mt-1 max-w-prose text-ink-muted">{summary}</p>
        )}
        {updatedAt && (
          <p className="mt-1 text-sm text-ink-muted">
            {t("hoy.updatedAt")} {timeFormat.format(new Date(updatedAt))}
            {stale && ` · ${t("hoy.stale")}`}
          </p>
        )}
      </div>
      <RefreshControl workspaceId={workspaceId} />
    </header>
  );
}
