import { Button } from "../../components/Button";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/es-AR";
import { SettingsForm } from "./SettingsForm";
import { SettingsSummary } from "./SettingsSummary";
import { useAccountingSettings } from "./use-accounting";
import { useCanEditAccounting } from "./use-can-edit-accounting";

type SettingsSectionProps = { workspaceId: string; defaultCurrency: string };

export function SettingsSection({
  workspaceId,
  defaultCurrency,
}: SettingsSectionProps) {
  const settings = useAccountingSettings(workspaceId);
  const canEdit = useCanEditAccounting(workspaceId);

  return (
    <section
      aria-labelledby="contabilidad-costos"
      className="flex flex-col gap-4"
    >
      <div className="border-t border-hairline pt-6">
        <h2 id="contabilidad-costos" className="text-lg font-semibold">
          {t("accounting.settings.title")}
        </h2>
        <p className="mt-1 max-w-prose text-ink-muted">
          {t("accounting.settings.intro")}
        </p>
      </div>
      {settings.isPending && (
        <SkeletonRegion
          label={t("common.loading")}
          className="flex max-w-xs flex-col gap-4"
        >
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </SkeletonRegion>
      )}
      {settings.isError && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p>{t("accounting.settings.loadError")}</p>
          <Button variant="secondary" onClick={() => void settings.refetch()}>
            {t("errors.retry")}
          </Button>
        </div>
      )}
      {settings.data &&
        (canEdit ? (
          <SettingsForm
            key={settings.data.updatedAt}
            workspaceId={workspaceId}
            initial={settings.data}
            defaultCurrency={defaultCurrency}
          />
        ) : (
          <SettingsSummary {...settings.data} />
        ))}
    </section>
  );
}
