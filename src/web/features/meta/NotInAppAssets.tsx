import type { MetaBusinessAssetsDto } from "../../../shared/schemas/meta-connections";
import { t } from "../../i18n/text";

type NotInAppAssetsProps = { assets: MetaBusinessAssetsDto["assets"] };

export function NotInAppAssets({ assets }: NotInAppAssetsProps) {
  if (assets.length === 0) return null;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-lg font-semibold">
        {t("metaAssets.business.notInApp")}
      </legend>
      <p className="text-ink-muted">{t("metaAssets.business.notInAppHint")}</p>
      <ul className="flex flex-col">
        {assets.map((asset) => (
          <li key={asset.metaId} className="flex gap-3 py-2">
            <span>{asset.name}</span>
            <span className="text-ink-subtle tabular-nums">{asset.metaId}</span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
