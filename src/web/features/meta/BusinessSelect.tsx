import { Select } from "../../components/Select";
import { t } from "../../i18n/text";
import { MetaLoadError } from "./MetaLoadError";
import { useBusinesses } from "./use-meta-businesses";

export const ALL_BUSINESSES = "";

type BusinessSelectProps = {
  workspaceId: string;
  connectionId: string;
  value: string;
  onChange: (businessId: string) => void;
};

export function BusinessSelect({
  workspaceId,
  connectionId,
  value,
  onChange,
}: BusinessSelectProps) {
  const businesses = useBusinesses(workspaceId, connectionId);

  if (businesses.isError)
    return (
      <MetaLoadError
        error={businesses.error}
        onRetry={() => void businesses.refetch()}
      />
    );
  if (businesses.data?.length === 0) return null;

  const options = [
    { value: ALL_BUSINESSES, label: t("metaAssets.business.all") },
    ...(businesses.data ?? []).map(({ metaId, name }) => ({
      value: metaId,
      label: name,
    })),
  ];

  return (
    <div className="max-w-sm">
      <Select
        label={t("metaAssets.business.label")}
        options={options}
        value={value}
        disabled={businesses.isPending}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
