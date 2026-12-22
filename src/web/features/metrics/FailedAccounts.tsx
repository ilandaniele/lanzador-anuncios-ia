import type { FailedAccountDto } from "../../../shared/schemas/metrics";
import { t } from "../../i18n/text";

export function FailedAccounts({ accounts }: { accounts: FailedAccountDto[] }) {
  const groups = [
    {
      message: t("metrics.accountsReconnect"),
      failed: accounts.filter(({ needsReconnect }) => needsReconnect),
    },
    {
      message: t("metrics.accountsFailed"),
      failed: accounts.filter(({ needsReconnect }) => !needsReconnect),
    },
  ].filter(({ failed }) => failed.length > 0);

  return groups.map(({ message, failed }) => (
    <p
      key={message}
      role="status"
      className="mb-4 rounded-sm bg-warn-soft px-3 py-2 text-warn"
    >
      {`${message} ${failed.map(({ name }) => name).join(", ")}`}
    </p>
  ));
}
