import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/text";

const SKELETON_POSTS = [0, 1, 2];

export function PageContentSkeleton() {
  return (
    <SkeletonRegion label={t("common.loading")} className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKELETON_POSTS.map((index) => (
          <Skeleton key={index} className="h-40 w-full" />
        ))}
      </div>
    </SkeletonRegion>
  );
}
