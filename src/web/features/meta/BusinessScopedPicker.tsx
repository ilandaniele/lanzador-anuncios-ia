import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/text";
import { AssetPicker } from "./AssetPicker";
import { MetaLoadError } from "./MetaLoadError";
import { NotInAppAssets } from "./NotInAppAssets";
import { notInApp, toBusinessScope } from "./business-scope";
import { useBusinessAssets } from "./use-meta-businesses";

type BusinessScopedPickerProps = {
  workspaceId: string;
  connectionId: string;
  businessId: string;
};

export function BusinessScopedPicker({
  workspaceId,
  connectionId,
  businessId,
}: BusinessScopedPickerProps) {
  const businessAssets = useBusinessAssets(
    workspaceId,
    connectionId,
    businessId,
  );

  if (businessAssets.isPending)
    return (
      <SkeletonRegion
        label={t("common.loading")}
        className="flex flex-col gap-4"
      >
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </SkeletonRegion>
    );

  if (businessAssets.isError)
    return (
      <MetaLoadError
        error={businessAssets.error}
        onRetry={() => void businessAssets.refetch()}
      />
    );

  if (businessAssets.data.assets.length === 0)
    return <p className="text-ink-muted">{t("metaAssets.business.empty")}</p>;

  const missing = notInApp(businessAssets.data);
  const someInApp = missing.length < businessAssets.data.assets.length;

  return (
    <div className="flex flex-col gap-6">
      <NotInAppAssets assets={missing} />
      {someInApp && (
        <AssetPicker
          workspaceId={workspaceId}
          scope={toBusinessScope(businessAssets.data)}
        />
      )}
    </div>
  );
}
