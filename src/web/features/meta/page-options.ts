import type { AssetDto } from "../../../shared/schemas/meta-connections";

export function selectablePages(assets: AssetDto[]) {
  const pages = assets.filter((asset) => asset.kind === "page");
  const enabled = pages.filter((page) => page.enabled);
  return enabled.length > 0 ? enabled : pages;
}
