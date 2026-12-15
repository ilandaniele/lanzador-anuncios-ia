import { useState } from "react";
import type { PartialLaunchDraft } from "../../../shared/schemas/launch";
import { cardClass, cx, focusRing } from "../../components/classes";
import { Icon } from "../../components/Icon";
import { useSummaryRows } from "../../features/launch/use-summary-rows";
import { t } from "../../i18n/es-AR";

type LiveSummaryProps = {
  workspaceId: string;
  draft: PartialLaunchDraft;
  onSelectStep: (index: number) => void;
};

function SummaryMark({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "flex size-5 shrink-0 items-center justify-center rounded-full text-xs",
        filled ? "bg-gain text-surface" : "border border-rule-strong",
      )}
    >
      {filled && <Icon name="check" />}
    </span>
  );
}

export function LiveSummary({
  workspaceId,
  draft,
  onSelectStep,
}: LiveSummaryProps) {
  const [open, setOpen] = useState(false);
  const rows = useSummaryRows(workspaceId, draft);

  return (
    <aside
      aria-label={t("launcher.summary.title")}
      className={cx(
        cardClass,
        "lg:sticky lg:top-32 lg:w-80 lg:shrink-0 lg:self-start",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <h2 className="text-lg font-bold">{t("launcher.summary.title")}</h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cx(
            "min-h-10 rounded-xs font-semibold text-primary lg:hidden",
            focusRing,
          )}
        >
          {t(open ? "launcher.summary.hide" : "launcher.summary.show")}
        </button>
      </div>
      <ul
        className={cx(
          "divide-y divide-hairline border-t border-hairline px-5 py-1",
          !open && "hidden lg:block",
        )}
      >
        {rows.map(({ key, label, value, step }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => onSelectStep(step)}
              className={cx(
                "flex min-h-11 w-full items-center gap-2.5 rounded-xs py-2 text-left hover-fine:text-primary",
                focusRing,
              )}
            >
              <SummaryMark filled={Boolean(value)} />
              <span className="shrink-0 text-ink-muted">{label}</span>
              <span
                className={cx(
                  "min-w-0 flex-1 text-right break-words",
                  value ? "font-semibold" : "text-ink-subtle",
                )}
              >
                {value ?? t("launcher.summary.empty")}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
