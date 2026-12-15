import type { DailyPointDto } from "../../../shared/schemas/metrics";
import { HBar } from "../../components/HBar";
import { groupByCurrency } from "../../features/metrics/group-by-currency";
import { locale } from "../../i18n/language";
import { t } from "../../i18n/text";
import { formatMoney } from "../../lib/money";

const dayFormat = new Intl.DateTimeFormat(locale, {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

const formatDay = (date: string) =>
  dayFormat.format(new Date(`${date}T00:00:00Z`));

export function DailySpend({ daily }: { daily: DailyPointDto[] }) {
  return (
    <div className="flex flex-col gap-6">
      {groupByCurrency(daily).map(([currency, points]) => {
        const max = Math.max(...points.map(({ spendMinor }) => spendMinor));
        return (
          <section
            key={currency}
            aria-label={`${t("metricsCharts.dailyTitle")} ${currency}`}
          >
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
              {currency}
            </h3>
            <ol>
              {points.map(({ date, spendMinor }) => {
                const spend = formatMoney(spendMinor, currency);
                return (
                  <li
                    key={date}
                    className="grid grid-cols-[3.5rem_minmax(0,1fr)_7rem] items-center gap-3 border-b border-hairline py-1.5"
                  >
                    <time
                      dateTime={date}
                      className="text-sm tabular-nums text-ink-muted"
                    >
                      {formatDay(date)}
                    </time>
                    <HBar
                      value={spendMinor}
                      max={max}
                      tone="neutral"
                      label={`${t("metricsCharts.dailyBarLabel")} ${formatDay(date)}: ${spend}`}
                    />
                    <span className="text-right text-sm tabular-nums">
                      {spend}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
