import { useState } from "react";
import { AssetPicker } from "./AssetPicker";
import { ALL_BUSINESSES, BusinessSelect } from "./BusinessSelect";
import { BusinessScopedPicker } from "./BusinessScopedPicker";

type AssetChooserProps = { workspaceId: string; connectionId: string | null };

export function AssetChooser({ workspaceId, connectionId }: AssetChooserProps) {
  const [businessId, setBusinessId] = useState(ALL_BUSINESSES);

  if (!connectionId) return <AssetPicker workspaceId={workspaceId} />;

  return (
    <div className="flex flex-col gap-6">
      <BusinessSelect
        workspaceId={workspaceId}
        connectionId={connectionId}
        value={businessId}
        onChange={setBusinessId}
      />
      {businessId === ALL_BUSINESSES ? (
        <AssetPicker workspaceId={workspaceId} />
      ) : (
        <BusinessScopedPicker
          key={businessId}
          workspaceId={workspaceId}
          connectionId={connectionId}
          businessId={businessId}
        />
      )}
    </div>
  );
}
