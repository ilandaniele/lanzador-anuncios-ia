import { Button } from "../../components/Button";
import { t } from "../../i18n/es-AR";

type AnalyzeAdsButtonProps = {
  analyzing: boolean;
  onAnalyze: () => void;
};

export function AnalyzeAdsButton({
  analyzing,
  onAnalyze,
}: AnalyzeAdsButtonProps) {
  return (
    <Button
      variant="secondary"
      loading={analyzing}
      loadingLabel={t("common.working")}
      onClick={onAnalyze}
    >
      {t("metrics.analysis.button")}
    </Button>
  );
}
