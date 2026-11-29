import { useNavigate } from "react-router";
import type { ProductListItemDto } from "../../../shared/schemas/products";
import { useToast } from "../../components/Toast";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { copyFromProduct } from "../launch/draft-copy";
import { useCreateDraft } from "../launch/use-draft";

const PRODUCT_STEP = 3;

export function useProductLaunch(workspaceId: string) {
  const navigate = useNavigate();
  const { notify } = useToast();
  const createDraft = useCreateDraft(workspaceId);

  const launch = (product: ProductListItemDto) =>
    createDraft.mutate(
      { draft: { productId: product.id, copy: copyFromProduct(product) } },
      {
        onSuccess: ({ id }) =>
          navigate(
            `${workspacePath(workspaceId, "lanzador")}/${id}?paso=${PRODUCT_STEP}`,
          ),
        onError: () =>
          notify({ tone: "error", message: t("catalog.products.launchError") }),
      },
    );

  const launchingId = createDraft.isPending
    ? createDraft.variables?.draft.productId
    : undefined;

  return { launch, launchingId };
}
