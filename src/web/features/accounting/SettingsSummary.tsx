import type { AccountingSettingsDto } from "../../../shared/schemas/accounting";
import { t } from "../../i18n/text";
import { formatMinorForInput, formatMoney } from "../../lib/money";
import { withPercentSign } from "../../lib/with-percent-sign";

export function SettingsSummary({
  commissionBps,
  fixedCosts,
}: AccountingSettingsDto) {
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <p className="text-sm text-ink-muted">
        {t("accounting.settings.readOnly")}
      </p>
      <dl className="flex flex-col">
        <div className="flex justify-between border-b border-hairline py-2">
          <dt>{t("accounting.settings.commission")}</dt>
          <dd className="tabular-nums">
            {commissionBps === 0
              ? t("accounting.settings.commissionNone")
              : withPercentSign(formatMinorForInput(commissionBps))}
          </dd>
        </div>
        {fixedCosts.map(({ label, amountMinor, currency }, index) => (
          <div
            key={`${index}-${label}`}
            className="flex justify-between border-b border-hairline py-2"
          >
            <dt>{label}</dt>
            <dd className="tabular-nums">
              {formatMoney(amountMinor, currency)}{" "}
              <span className="text-ink-muted">
                {t("accounting.settings.perMonth")}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      {fixedCosts.length === 0 && (
        <p className="text-ink-muted">{t("accounting.settings.fixedEmpty")}</p>
      )}
    </div>
  );
}
