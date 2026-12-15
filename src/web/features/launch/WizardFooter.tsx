import { Button } from "../../components/Button";
import { t, type TextKey } from "../../i18n/es-AR";
import type { SaveState } from "./use-draft";

const SAVE_LABELS: Record<SaveState, TextKey> = {
  saved: "launcher.saved",
  saving: "launcher.saving",
  offline: "launcher.offline",
  failed: "launcher.saveFailed",
};

type WizardFooterProps = {
  saveState: SaveState;
  onBack?: () => void;
  onNext?: () => void;
  nextBlockedReason?: string;
};

export function WizardFooter({
  saveState,
  onBack,
  onNext,
  nextBlockedReason,
}: WizardFooterProps) {
  return (
    <footer className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:border-t before:border-rule before:bg-surface md:bottom-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            {t("launcher.back")}
          </Button>
        )}
        {onNext && nextBlockedReason && (
          <p aria-hidden="true" className="text-sm font-medium text-warn">
            {nextBlockedReason}
          </p>
        )}
      </div>
      <div className="ml-auto flex items-center gap-4">
        <p role="status" className="text-sm text-ink-muted">
          {t(SAVE_LABELS[saveState])}
        </p>
        {onNext && (
          <Button onClick={onNext} disabledReason={nextBlockedReason}>
            {t("launcher.next")}
          </Button>
        )}
      </div>
    </footer>
  );
}
