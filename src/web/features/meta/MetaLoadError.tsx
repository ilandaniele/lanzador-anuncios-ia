import { Button } from "../../components/Button";
import { t } from "../../i18n/text";
import { metaErrorMessage } from "./meta-errors";

type MetaLoadErrorProps = { error: unknown; onRetry: () => void };

export function MetaLoadError({ error, onRetry }: MetaLoadErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <p>{metaErrorMessage(error)}</p>
      <Button variant="secondary" onClick={onRetry}>
        {t("errors.retry")}
      </Button>
    </div>
  );
}
