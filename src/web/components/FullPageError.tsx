import { t } from "../i18n/text";
import { Button } from "./Button";
import { FullPageMessage } from "./FullPageMessage";

type FullPageErrorProps = { actionLabel: string; onAction: () => void };

export function FullPageError({ actionLabel, onAction }: FullPageErrorProps) {
  return (
    <FullPageMessage>
      <p role="alert">{t("errors.generic")}</p>
      <Button variant="secondary" onClick={onAction}>
        {actionLabel}
      </Button>
    </FullPageMessage>
  );
}
