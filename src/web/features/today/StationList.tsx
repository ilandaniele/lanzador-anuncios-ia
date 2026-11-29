import type { ReactNode } from "react";
import type { TodayAccountDto } from "../../../shared/schemas/today";
import { HBar } from "../../components/HBar";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";
import { Delta } from "../metrics/Delta";
import { RoasValue } from "../metrics/RoasValue";
import { BulletinSection } from "./BulletinSection";
import { groupStations, maxSpendByCurrency } from "./group-stations";
import { kpiText } from "./kpi-text";

const WIDE_COLUMNS =
  "md:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))] md:gap-x-4";

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-muted md:sr-only">
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

type StationRowProps = { account: TodayAccountDto; maxSpendMinor: number };

function StationRow({ account, maxSpendMinor }: StationRowProps) {
  const spend = formatMoney(account.spendTodayMinor, account.currency);
  return (
    <li className="py-3 hover-fine:bg-surface-sunken/40">
      <dl
        className={`grid grid-cols-2 gap-x-4 gap-y-2 md:items-start ${WIDE_COLUMNS}`}
      >
        <div className="col-span-2 min-w-0 md:col-span-1">
          <dt className="sr-only">{t("bulletin.stations.name")}</dt>
          <dd className="truncate font-medium">{account.name}</dd>
          <dd className="text-xs uppercase tracking-wide text-ink-muted">
            {account.currency}
          </dd>
        </div>
        <Cell label={t("bulletin.stations.spend")}>
          {spend}
          <Delta
            sense="neutral"
            current={account.spendTodayMinor}
            previous={account.spendYesterdayMinor}
          />
          <HBar
            value={account.spendTodayMinor}
            max={maxSpendMinor}
            label={`${account.name}: ${spend}`}
            className="mt-1"
          />
        </Cell>
        <Cell label={t("bulletin.stations.purchases")}>
          {account.purchases}
        </Cell>
        <Cell label={t("bulletin.stations.cpa")}>
          {kpiText("cpaMinor", account.cpaMinor, account.currency)}
        </Cell>
        <Cell label={t("bulletin.stations.roas")}>
          <RoasValue roas={account.roas} breakEvenRoas={null} />
        </Cell>
      </dl>
    </li>
  );
}

function StationHeader() {
  return (
    <div
      aria-hidden="true"
      className={`hidden border-b border-hairline pb-1 text-xs uppercase tracking-wide text-ink-muted md:grid ${WIDE_COLUMNS}`}
    >
      <span>{t("bulletin.stations.name")}</span>
      <span>{t("bulletin.stations.spend")}</span>
      <span>{t("bulletin.stations.purchases")}</span>
      <span>{t("bulletin.stations.cpa")}</span>
      <span>{t("bulletin.stations.roas")}</span>
    </div>
  );
}

export function StationList({ accounts }: { accounts: TodayAccountDto[] }) {
  const maxima = maxSpendByCurrency(accounts);
  return (
    <BulletinSection title={t("bulletin.stations.title")}>
      {accounts.length === 0 ? (
        <p className="py-3 text-ink-muted">{t("bulletin.stations.empty")}</p>
      ) : (
        <>
          <StationHeader />
          {groupStations(accounts).map(
            ({ businessName, accounts: members }) => (
              <div key={businessName ?? ""} className="mt-4 first:mt-2">
                <h3 className="text-sm font-semibold text-ink">
                  {businessName ?? t("bulletin.stations.noBusiness")}
                </h3>
                <ul className="mt-1 divide-y divide-hairline border-y border-hairline">
                  {members.map((account) => (
                    <StationRow
                      key={account.id}
                      account={account}
                      maxSpendMinor={maxima.get(account.currency) ?? 0}
                    />
                  ))}
                </ul>
              </div>
            ),
          )}
        </>
      )}
    </BulletinSection>
  );
}
