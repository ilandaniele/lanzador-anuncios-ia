import type { ReactNode } from "react";
import type { TodayAccountDto } from "../../../shared/schemas/today";
import { cardClass, cx } from "../../components/classes";
import { HBar } from "../../components/HBar";
import { t } from "../../i18n/es-AR";
import { formatMoney } from "../../lib/money";
import { Delta } from "../metrics/Delta";
import { formatPercentPlain } from "../metrics/metric-format";
import { RoasValue } from "../metrics/RoasValue";
import type { StationGroup } from "./group-stations";
import { kpiText } from "./kpi-text";
import { type CurrencyTotal, kpiValues, totalsByCurrency } from "./totals";

const TONE_CLASS = {
  primary: { edge: "border-primary", name: "text-primary" },
  accent: { edge: "border-accent", name: "text-accent" },
} as const;
export type BusinessTone = keyof typeof TONE_CLASS;

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 text-lg font-bold tabular-nums">{children}</dd>
    </div>
  );
}

type CurrencyFiguresProps = {
  total: CurrencyTotal;
  workspaceSpendMinor: number;
  tone: BusinessTone;
};

function CurrencyFigures({
  total,
  workspaceSpendMinor,
  tone,
}: CurrencyFiguresProps) {
  const { currency, spendTodayMinor, purchases } = total;
  const { roas, cpaMinor } = kpiValues(total);
  const share =
    workspaceSpendMinor > 0 ? (spendTodayMinor / workspaceSpendMinor) * 100 : 0;
  const shareText = `${formatPercentPlain(share)} ${t("bulletin.stations.shareOf")} ${currency}`;
  return (
    <div>
      <p className="text-3xl font-bold tracking-tight tabular-nums">
        {formatMoney(spendTodayMinor, currency)}
      </p>
      <HBar
        value={spendTodayMinor}
        max={workspaceSpendMinor}
        label={shareText}
        tone={tone}
        className="mt-3"
      />
      <p aria-hidden="true" className="mt-1.5 text-sm text-ink-muted">
        {shareText}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-3">
        <Stat label={t("bulletin.stations.purchases")}>{purchases}</Stat>
        <Stat label={t("bulletin.stations.roas")}>
          <RoasValue roas={roas.current} breakEvenRoas={null} />
        </Stat>
        <Stat label={t("bulletin.stations.cpa")}>
          {kpiText("cpaMinor", cpaMinor.current, currency)}
        </Stat>
      </dl>
    </div>
  );
}

function AccountRow({ account }: { account: TodayAccountDto }) {
  return (
    <li className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="truncate font-semibold">{account.name}</p>
        <p className="text-sm text-ink-muted">
          {account.purchases} {t("bulletin.stations.purchases").toLowerCase()}
          {" · "}
          {t("bulletin.stations.cpa")}{" "}
          {kpiText("cpaMinor", account.cpaMinor, account.currency)}
          {" · "}
          {t("bulletin.stations.roas")}{" "}
          <RoasValue roas={account.roas} breakEvenRoas={null} />
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-semibold tabular-nums">
          {formatMoney(account.spendTodayMinor, account.currency)}
        </p>
        <Delta
          sense="neutral"
          current={account.spendTodayMinor}
          previous={account.spendYesterdayMinor}
        />
      </div>
    </li>
  );
}

type BusinessCardProps = {
  group: StationGroup;
  spendByCurrency: Map<string, number>;
  tone: BusinessTone;
};

export function BusinessCard({
  group: { businessName, accounts },
  spendByCurrency,
  tone,
}: BusinessCardProps) {
  const { edge, name } = TONE_CLASS[tone];
  return (
    <article className={cx(cardClass, "border-t-4 p-5", edge)}>
      <h3 className={cx("text-lg font-bold", name)}>
        {businessName ?? t("bulletin.stations.noBusiness")}
      </h3>
      <p className="text-sm text-ink-muted">
        {accounts.length}{" "}
        {t(
          accounts.length === 1
            ? "bulletin.stations.accountOne"
            : "bulletin.stations.accountMany",
        )}
      </p>
      <div className="mt-4 grid gap-6">
        {totalsByCurrency(accounts).map((total) => (
          <CurrencyFigures
            key={total.currency}
            total={total}
            workspaceSpendMinor={spendByCurrency.get(total.currency) ?? 0}
            tone={tone}
          />
        ))}
      </div>
      <ul className="mt-4 divide-y divide-hairline border-t border-hairline">
        {accounts.map((account) => (
          <AccountRow key={account.id} account={account} />
        ))}
      </ul>
    </article>
  );
}
