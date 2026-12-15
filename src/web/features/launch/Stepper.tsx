import { cx, focusRing } from "../../components/classes";
import { t, type TextKey } from "../../i18n/es-AR";
import { StepBadge, type StepBadgeState } from "./StepBadge";

export type StepperStep = {
  label: TextKey;
  complete: boolean;
  reachable: boolean;
};

type StepperProps = {
  steps: StepperStep[];
  currentIndex: number;
  onSelect: (index: number) => void;
};

function badgeState(current: boolean, complete: boolean): StepBadgeState {
  if (current) return "current";
  return complete ? "complete" : "pending";
}

export function Stepper({ steps, currentIndex, onSelect }: StepperProps) {
  const currentLabel = t(steps[currentIndex]!.label);
  return (
    <nav aria-label={t("launcher.stepperLabel")}>
      <p className="font-semibold md:hidden">
        {`${t("launcher.stepCounter")} ${currentIndex + 1} ${t("launcher.stepOf")} ${steps.length} · ${currentLabel}`}
      </p>
      <ol className="hidden items-center gap-2 md:flex">
        {steps.map((step, index) => {
          const current = index === currentIndex;
          return (
            <li key={step.label} className="flex items-center gap-2">
              <button
                type="button"
                disabled={!step.reachable}
                aria-current={current ? "step" : undefined}
                onClick={() => onSelect(index)}
                className={cx(
                  "flex min-h-10 items-center gap-2 rounded-sm px-2 disabled:text-ink-subtle",
                  current ? "font-semibold" : "text-ink",
                  focusRing,
                )}
              >
                <StepBadge
                  number={index + 1}
                  state={badgeState(current, step.complete)}
                />
                {t(step.label)}
              </button>
              {index < steps.length - 1 && (
                <span aria-hidden="true" className="h-px w-4 bg-rule-strong" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
