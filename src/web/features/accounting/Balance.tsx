import type { RangePreset } from "../../../shared/insight-range";
import { Button } from "../../components/Button";
import { EmptyState } from "../../components/EmptyState";
import { t } from "../../i18n/text";
import { FailedAccounts } from "../metrics/FailedAccounts";
import { BalanceSkeleton } from "./BalanceSkeleton";
import { PnlLedger } from "./PnlLedger";
import { UncostedNote } from "./UncostedNote";
import { useAccounting } from "./use-accounting";

type BalanceProps = { workspaceId: string; range: RangePreset };

export function Balance({ workspaceId, range }: BalanceProps) {
  const accounting = useAccounting(workspaceId, range);

  if (accounting.isPending) return <BalanceSkeleton />;

  if (accounting.isError)
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{t("accounting.loadError")}</p>
        <Button variant="secondary" onClick={() => void accounting.refetch()}>
          {t("errors.retry")}
        </Button>
      </div>
    );

  const { lines, days, stale, failedAccounts } = accounting.data;
  if (lines.length === 0)
    return (
      <div>
        <FailedAccounts accounts={failedAccounts} />
        <EmptyState message={t("accounting.empty")} />
      </div>
    );

  return (
    <div>
      <FailedAccounts accounts={failedAccounts} />
      <div className="flex flex-col gap-8">
        <p className="text-sm text-ink-muted">
          {days === 1
            ? t("accounting.daysOne")
            : `${days} ${t("accounting.daysMany")}`}
        </p>
        {stale && <p className="text-sm text-warn">{t("accounting.stale")}</p>}
        {lines.map((line) => (
          <section key={line.currency} className="flex flex-col gap-2">
            <PnlLedger line={line} />
            {line.purchasesWithoutCost > 0 && (
              <UncostedNote
                workspaceId={workspaceId}
                count={line.purchasesWithoutCost}
              />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
