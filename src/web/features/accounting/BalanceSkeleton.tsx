import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/es-AR";

const LEDGER_ROWS = 9;

export function BalanceSkeleton() {
  return (
    <SkeletonRegion
      label={t("common.loading")}
      className="flex max-w-xl flex-col"
    >
      <Skeleton className="mb-2 h-3 w-12" />
      {Array.from({ length: LEDGER_ROWS }, (_, index) => (
        <div
          key={index}
          className="flex items-center justify-between border-b border-hairline py-3"
        >
          <Skeleton className="w-40" />
          <Skeleton className="w-24" />
        </div>
      ))}
    </SkeletonRegion>
  );
}
