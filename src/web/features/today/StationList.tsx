import { useId } from "react";
import type { TodayAccountDto } from "../../../shared/schemas/today";
import { cardClass, cx } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { BusinessCard, type BusinessTone } from "./BusinessCard";
import { groupStations } from "./group-stations";
import { totalsByCurrency } from "./totals";

const TONES: BusinessTone[] = ["primary", "accent"];

export function StationList({ accounts }: { accounts: TodayAccountDto[] }) {
  const titleId = useId();
  const spendByCurrency = new Map(
    totalsByCurrency(accounts).map(({ currency, spendTodayMinor }) => [
      currency,
      spendTodayMinor,
    ]),
  );
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-3 text-lg font-bold">
        {t("bulletin.stations.title")}
      </h2>
      {accounts.length === 0 ? (
        <p className={cx(cardClass, "p-8 text-center text-ink-muted")}>
          {t("bulletin.stations.empty")}
        </p>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {groupStations(accounts).map((group, index) => (
            <BusinessCard
              key={group.businessName ?? ""}
              group={group}
              spendByCurrency={spendByCurrency}
              tone={TONES[index % TONES.length]!}
            />
          ))}
        </div>
      )}
    </section>
  );
}
