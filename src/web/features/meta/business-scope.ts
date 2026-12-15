import type {
  AssetDto,
  MetaBusinessAssetsDto,
} from "../../../shared/schemas/meta-connections";
import { t } from "../../i18n/text";
import { fillText } from "../../lib/fill-template";

export type BusinessScope = { name: string; metaIds: ReadonlySet<string> };

export const toBusinessScope = ({
  business,
  assets,
}: MetaBusinessAssetsDto): BusinessScope => ({
  name: business.name,
  metaIds: new Set(assets.map((asset) => asset.metaId)),
});

const ownerMetaId = (asset: AssetDto) =>
  asset.kind === "instagram" || asset.kind === "pixel"
    ? asset.parentMetaId
    : asset.metaId;

export const inBusinessScope = (assets: AssetDto[], scope: BusinessScope) =>
  assets.filter((asset) => {
    const owner = ownerMetaId(asset);
    return owner !== null && scope.metaIds.has(owner);
  });

export const notInApp = ({ assets }: MetaBusinessAssetsDto) =>
  assets.filter((asset) => asset.assetId === null);

export const businessSavedMessage = (business: string, count: number) =>
  count === 1
    ? fillText(t("metaAssets.business.savedOne"), { business })
    : fillText(t("metaAssets.business.savedMany"), { business, count });
