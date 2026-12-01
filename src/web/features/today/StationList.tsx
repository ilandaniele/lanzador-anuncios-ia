import type { ReactNode } from "react";
import type { TodayAccountDto } from "../../../shared/schemas/today";
import { HBar } from "../../components/HBar";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";
import { Delta } from "../metrics/Delta";
import { RoasValue } from "../metrics/RoasValue";
import { BulletinSection } from "./BulletinSection";
import { groupStations } from "./group-stations";
import { kpiText } from "./kpi-text";

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs uppercase tracking-wide text-ink-muted">
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

function StationCard({ account }: { account: TodayAccountDto }) {
  const spend = formatMoney(account.spendTodayMinor, account.currency);
  return (
    <li className="rounded-lg border border-hairline bg-surface p-4 shadow-sm">
      <dl className="grid gap-4">
        <div className="min-w-0">
          <dt className="sr-only">{t("bulletin.stations.name")}</dt>
          <dd className="truncate font-semibold">{account.name}</dd>
          <dd className="truncate text-xs text-ink-muted">
            {account.businessName ?? t("bulletin.stations.noBusiness")} ·{" "}
            {account.currency}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-muted">
            {t("bulletin.stations.spend")}
          </dt>
          <dd className="mt-0.5 text-2xl font-bold tabular-nums">{spend}</dd>
          <dd>
            <Delta
              sense="neutral"
              current={account.spendTodayMinor}
              previous={account.spendYesterdayMinor}
            />
          </dd>
          <dd>
            <HBar
              value={Math.min(
                account.spendTodayMinor,
                account.spendYesterdayMinor,
              )}
              max={account.spendYesterdayMinor}
              label={`${account.name}: ${spend}`}
              tone="primary"
              className="mt-2 rounded-full"
            />
          </dd>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Stat label={t("bulletin.stations.purchases")}>
            {account.purchases}
          </Stat>
          <Stat label={t("bulletin.stations.cpa")}>
            {kpiText("cpaMinor", account.cpaMinor, account.currency)}
          </Stat>
          <Stat label={t("bulletin.stations.roas")}>
            <span className="inline-block rounded-full bg-primary-soft px-2 py-0.5 text-sm text-ink">
              <RoasValue roas={account.roas} breakEvenRoas={null} />
            </span>
          </Stat>
        </div>
      </dl>
    </li>
  );
}

export function StationList({ accounts }: { accounts: TodayAccountDto[] }) {
  return (
    <BulletinSection title={t("bulletin.stations.title")}>
      {accounts.length === 0 ? (
        <p className="py-3 text-ink-muted">{t("bulletin.stations.empty")}</p>
      ) : (
        groupStations(accounts).map(({ businessName, accounts: members }) => (
          <div key={businessName ?? ""} className="mt-4 first:mt-2">
            <h3 className="text-sm font-semibold text-ink">
              {businessName ?? t("bulletin.stations.noBusiness")}
            </h3>
            <ul className="mt-2 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {members.map((account) => (
                <StationCard key={account.id} account={account} />
              ))}
            </ul>
          </div>
        ))
      )}
    </BulletinSection>
  );
}
