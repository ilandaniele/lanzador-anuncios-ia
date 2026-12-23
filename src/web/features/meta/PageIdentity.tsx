import type { PageContentDto } from "../../../shared/schemas/meta-connections";
import { t } from "../../i18n/text";
import { fillText } from "../../lib/fill-template";
import { PageImage } from "./PageImage";
import { formatFollowers } from "./page-content-format";

type PageIdentityProps = { page: PageContentDto["page"] };

export function PageIdentity({ page }: PageIdentityProps) {
  return (
    <div className="flex items-center gap-4">
      <PageImage
        url={page.pictureUrl}
        alt={fillText(t("metaAssets.pageContent.pictureAlt"), {
          name: page.name,
        })}
        className="size-16 rounded-full"
      />
      <div className="min-w-0">
        <h4 className="truncate text-lg font-semibold">{page.name}</h4>
        <p className="text-ink-muted tabular-nums">
          {page.followersCount === null
            ? t("metaAssets.pageContent.followersUnknown")
            : fillText(t("metaAssets.pageContent.followers"), {
                count: formatFollowers(page.followersCount),
              })}
        </p>
        <p className="text-ink-subtle">
          {t("metaAssets.pageContent.pageId")}{" "}
          <span className="tabular-nums">{page.metaId}</span>
        </p>
      </div>
    </div>
  );
}
