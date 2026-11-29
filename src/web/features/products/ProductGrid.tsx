import type { ProductCardDto } from "../../../shared/schemas/products";
import { Button } from "../../components/Button";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/es-AR";
import { ProductCard } from "./ProductCard";

const SKELETON_CARDS = 6;
const gridClass = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

type ProductGridProps = {
  workspaceId: string;
  products: ProductCardDto[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  empty: string;
  canEdit: boolean;
  launchingId: string | undefined;
  onUse: (product: ProductCardDto) => void;
};

export function ProductGrid({
  workspaceId,
  products,
  loading,
  error,
  onRetry,
  empty,
  canEdit,
  launchingId,
  onUse,
}: ProductGridProps) {
  if (loading) {
    return (
      <SkeletonRegion label={t("common.loading")} className={gridClass}>
        {Array.from({ length: SKELETON_CARDS }, (_, index) => (
          <Skeleton key={index} className="h-52" />
        ))}
      </SkeletonRegion>
    );
  }
  if (error) {
    return (
      <div className="py-6 text-center">
        <p role="alert" className="mb-2 text-loss">
          {t("products.loadError")}
        </p>
        <Button variant="secondary" onClick={onRetry}>
          {t("errors.retry")}
        </Button>
      </div>
    );
  }
  if (products.length === 0) {
    return <p className="py-6 text-center text-ink-muted">{empty}</p>;
  }
  return (
    <ul aria-label={t("products.caption")} className={gridClass}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          workspaceId={workspaceId}
          product={product}
          canEdit={canEdit}
          launching={launchingId === product.id}
          onUse={onUse}
        />
      ))}
    </ul>
  );
}
