import { Button } from "../../components/Button";
import { t } from "../../i18n/text";
import { MetaLoadError } from "./MetaLoadError";
import { PageContentSkeleton } from "./PageContentSkeleton";
import { PageIdentity } from "./PageIdentity";
import { PagePost } from "./PagePost";
import { usePageContent } from "./use-page-content";

type PageContentPanelProps = { workspaceId: string; assetId: string };

export function PageContentPanel({
  workspaceId,
  assetId,
}: PageContentPanelProps) {
  const content = usePageContent(workspaceId, assetId);

  if (content.isPending) return <PageContentSkeleton />;

  if (content.isError)
    return (
      <MetaLoadError
        error={content.error}
        onRetry={() => void content.refetch()}
      />
    );

  const { page, posts } = content.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageIdentity page={page} />
        <Button
          variant="secondary"
          loading={content.isFetching}
          loadingLabel={t("common.working")}
          onClick={() => void content.refetch()}
        >
          {t("metaAssets.pageContent.refresh")}
        </Button>
      </div>
      <h4 className="text-lg font-semibold">
        {t("metaAssets.pageContent.recentPosts")}
      </h4>
      {posts.length === 0 ? (
        <p className="text-ink-muted">{t("metaAssets.pageContent.noPosts")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PagePost key={post.id} post={post} pageName={page.name} />
          ))}
        </ul>
      )}
    </div>
  );
}
