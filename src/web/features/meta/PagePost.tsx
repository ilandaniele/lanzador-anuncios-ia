import type { PageContentDto } from "../../../shared/schemas/meta-connections";
import { buttonClass } from "../../components/Button";
import { t } from "../../i18n/text";
import { fillText } from "../../lib/fill-template";
import { PageImage } from "./PageImage";
import { formatPostDate } from "./page-content-format";

type PagePostProps = {
  post: PageContentDto["posts"][number];
  pageName: string;
};

export function PagePost({ post, pageName }: PagePostProps) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-rule p-4">
      <PageImage
        url={post.pictureUrl}
        alt={fillText(t("metaAssets.pageContent.postImageAlt"), {
          name: pageName,
        })}
        className="aspect-video w-full rounded-sm"
      />
      <p className="line-clamp-3 break-words">
        {post.message ?? (
          <span className="text-ink-muted">
            {t("metaAssets.pageContent.noText")}
          </span>
        )}
      </p>
      <time dateTime={post.createdTime} className="text-ink-muted">
        {formatPostDate(post.createdTime)}
      </time>
      {post.permalinkUrl && (
        <a
          href={post.permalinkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("ghost", "self-start")}
        >
          {t("metaAssets.pageContent.viewOnFacebook")}
        </a>
      )}
    </li>
  );
}
