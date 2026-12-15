import { pageTitleClass } from "../../components/classes";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Button } from "../../components/Button";
import { ToastProvider } from "../../components/Toast";
import { ProductGrid } from "../../features/products/ProductGrid";
import { useCanEdit } from "../../features/products/use-can-edit";
import { useProductLaunch } from "../../features/products/use-product-launch";
import { useProducts } from "../../features/products/use-products";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";

function ProductosContent({ workspaceId }: { workspaceId: string }) {
  const [archived, setArchived] = useState(false);
  const products = useProducts(workspaceId, archived);
  const canEdit = useCanEdit(workspaceId);
  const { launch, launchingId } = useProductLaunch(workspaceId);
  const navigate = useNavigate();

  return (
    <section aria-labelledby="productos-titulo">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 id="productos-titulo" className={pageTitleClass}>
          {t("products.title")}
        </h1>
        {canEdit && (
          <Button
            onClick={() =>
              navigate(workspacePath(workspaceId, "productos/nuevo"))
            }
          >
            {t("products.newProduct")}
          </Button>
        )}
      </div>
      <label className="mb-4 flex items-center gap-2">
        <input
          type="checkbox"
          checked={archived}
          onChange={(event) => setArchived(event.target.checked)}
        />
        {t("products.showArchived")}
      </label>
      <ProductGrid
        workspaceId={workspaceId}
        products={products.data?.pages.flatMap((page) => page.data) ?? []}
        loading={products.isPending}
        error={products.isError}
        onRetry={() => void products.refetch()}
        empty={t(archived ? "products.emptyArchived" : "products.empty")}
        canEdit={canEdit}
        launchingId={launchingId}
        onUse={launch}
      />
      {products.hasNextPage && (
        <div className="mt-4 flex justify-center">
          <Button
            variant="secondary"
            loading={products.isFetchingNextPage}
            loadingLabel={t("common.working")}
            onClick={() => void products.fetchNextPage()}
          >
            {t("products.loadMore")}
          </Button>
        </div>
      )}
    </section>
  );
}

export default function ProductosPage() {
  const { workspaceId = "" } = useParams();

  return (
    <ToastProvider>
      <ProductosContent workspaceId={workspaceId} />
    </ToastProvider>
  );
}
