import { cx, pageTitleClass } from "../../components/classes";
import { ResultBanner } from "../../components/ResultBanner";
import { useState } from "react";
import { useSearchParams } from "react-router";
import type { PartialLaunchDraft } from "../../../shared/schemas/launch";
import { googleConnectFailureMessage } from "../../features/google/google-errors";
import { reachableStepCount } from "../../features/launch/step-completion";
import { Stepper } from "../../features/launch/Stepper";
import { useDraftAutosave } from "../../features/launch/use-draft";
import { WizardFooter } from "../../features/launch/WizardFooter";
import { t } from "../../i18n/text";
import { LiveSummary } from "./LiveSummary";
import { StepCard } from "./StepCard";
import { WIZARD_STEPS } from "./wizard-steps";

type WizardShellProps = {
  workspaceId: string;
  launchId: string;
  initialDraft: PartialLaunchDraft;
};

const STEP_PARAM = "paso";
const GOOGLE_PARAMS = ["google", "motivo"];
const DRIVE_STEP = "4";

function clampStep(requested: string | null, lastReachable: number) {
  const index = Number(requested ?? 1) - 1;
  return Number.isInteger(index)
    ? Math.min(Math.max(index, 0), lastReachable)
    : 0;
}

export function WizardShell({
  workspaceId,
  launchId,
  initialDraft,
}: WizardShellProps) {
  const { draft, update, saveNow, saveState } = useDraftAutosave(
    workspaceId,
    launchId,
    initialDraft,
  );
  const [params, setParams] = useSearchParams();
  const [blockReason, setBlockReason] = useState<string | null>(null);

  const reachable = reachableStepCount(WIZARD_STEPS, draft);
  const returnsFromGoogle = params.has("google");
  const current = clampStep(
    params.get(STEP_PARAM) ?? (returnsFromGoogle ? DRIVE_STEP : null),
    reachable - 1,
  );
  const googleFailed = params.get("google") === "error";
  const step = WIZARD_STEPS[current]!;
  const Step = step.Component;
  const isLast = current === WIZARD_STEPS.length - 1;
  const lastAllowed = blockReason ? current : reachable - 1;
  const nextBlockedReason =
    blockReason ??
    (step.isComplete(draft) ? undefined : t("launcher.nextIncomplete"));

  function goTo(index: number) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set(STEP_PARAM, String(index + 1));
      GOOGLE_PARAMS.forEach((param) => next.delete(param));
      return next;
    });
  }

  return (
    <main className="mx-auto flex max-w-[1180px] flex-col md:-mb-8 md:min-h-[calc(100dvh-128px)]">
      <h1 className={cx(pageTitleClass, "mb-4")}>{t("launcher.title")}</h1>
      <Stepper
        currentIndex={current}
        onSelect={goTo}
        steps={WIZARD_STEPS.map(({ label, isComplete }, index) => ({
          label,
          complete: isComplete(draft),
          reachable: index <= lastAllowed,
        }))}
      />
      <div className="my-6 flex flex-col gap-6 lg:flex-row-reverse">
        <LiveSummary
          workspaceId={workspaceId}
          draft={draft}
          onSelectStep={(index) => goTo(Math.min(index, lastAllowed))}
        />
        <div className="min-w-0 flex-1">
          <StepCard
            number={current + 1}
            title={t(step.label)}
            complete={step.isComplete(draft)}
          >
            {googleFailed && (
              <ResultBanner
                result="error"
                errorText={googleConnectFailureMessage(params.get("motivo"))}
              />
            )}
            {Step ? (
              <Step
                key={current}
                workspaceId={workspaceId}
                draft={draft}
                update={update}
                saveNow={saveNow}
                setBlockReason={setBlockReason}
              />
            ) : (
              <p>{t("launcher.stepUnavailable")}</p>
            )}
          </StepCard>
        </div>
      </div>
      <WizardFooter
        saveState={saveState}
        onBack={current > 0 ? () => goTo(current - 1) : undefined}
        onNext={isLast ? undefined : () => goTo(current + 1)}
        nextBlockedReason={nextBlockedReason}
      />
    </main>
  );
}
