import { cx } from "../../components/classes";
import { Icon } from "../../components/Icon";

export type StepBadgeState = "current" | "complete" | "pending";

const stateClass: Record<StepBadgeState, string> = {
  current: "bg-primary text-on-primary",
  complete: "bg-gain text-surface",
  pending: "bg-fill text-ink-muted",
};

export function StepBadge({
  number,
  state,
}: {
  number: number;
  state: StepBadgeState;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
        stateClass[state],
      )}
    >
      {state === "complete" ? <Icon name="check" /> : number}
    </span>
  );
}
