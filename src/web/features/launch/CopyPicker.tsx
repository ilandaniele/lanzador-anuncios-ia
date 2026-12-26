import { cx, labelClass } from "../../components/classes";
import { EXTRA_COPIES_MAX } from "../../../shared/schemas/launch";
import type { CopyDto } from "../../../shared/schemas/copies";
import type { ProductDto } from "../../../shared/schemas/products";
import { Button } from "../../components/Button";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/text";
import { CopyGenerator } from "../ai/CopyGenerator";
import {
  copyFromProduct,
  copyFromSaved,
  draftCopies,
  type SavedCopy,
} from "./draft-copy";
import type { StepProps } from "./step-types";
import { useSavedCopies } from "./use-product-copies";

const COPIES_MAX = 1 + EXTRA_COPIES_MAX;

type CopyPickerProps = Pick<StepProps, "workspaceId" | "draft" | "update"> & {
  product: ProductDto;
};

const isSaved = (copy: object): copy is SavedCopy =>
  "copyId" in copy && Boolean(copy.copyId);

export function CopyPicker({
  workspaceId,
  draft,
  update,
  product,
}: CopyPickerProps) {
  const copies = useSavedCopies(workspaceId, product.id);
  const selected = draftCopies(draft).filter(isSaved);
  const selectedIds = selected.map(({ copyId }) => copyId);
  const isFull = selected.length >= COPIES_MAX;

  function toggle(copy: CopyDto) {
    const [first, ...extra] = selectedIds.includes(copy.id)
      ? selected.filter(({ copyId }) => copyId !== copy.id)
      : [...selected, copyFromSaved(copy, product.cta)];
    update({
      copy: first ?? copyFromProduct(product),
      extraCopies: extra.length > 0 ? extra : undefined,
    });
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cx(labelClass, "mb-1")}>
        {t("launcher.step3.copiesLegend")}
      </legend>
      <p className="text-ink-muted">{t("launcher.step3.copiesHint")}</p>
      {copies.isPending && (
        <SkeletonRegion label={t("common.loading")}>
          <Skeleton className="h-16" />
        </SkeletonRegion>
      )}
      {copies.isError && (
        <div role="alert" className="flex items-center gap-2">
          <p className="text-loss">{t("launcher.step3.copiesFailed")}</p>
          <Button variant="ghost" onClick={() => void copies.refetch()}>
            {t("errors.retry")}
          </Button>
        </div>
      )}
      {copies.data?.length === 0 && (
        <p className="text-ink-muted">{t("launcher.step3.copiesEmpty")}</p>
      )}
      {copies.data?.map((copy) => (
        <label
          key={copy.id}
          className="grid cursor-pointer grid-cols-[auto_1fr] items-start gap-x-3 rounded-sm border border-rule-strong bg-surface p-3 has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-sunken"
        >
          <input
            type="checkbox"
            className="mt-1"
            checked={selectedIds.includes(copy.id)}
            disabled={isFull && !selectedIds.includes(copy.id)}
            onChange={() => toggle(copy)}
          />
          <span className="font-medium">{copy.headline}</span>
          <span className="col-start-2 text-ink-muted">{copy.primaryText}</span>
        </label>
      ))}
      {selected.length > 1 && (
        <p className="text-ink-muted">{t("launcher.step3.copiesAlternate")}</p>
      )}
      {isFull && (
        <p className="text-ink-muted">{t("launcher.step3.copiesLimit")}</p>
      )}
      <CopyGenerator workspaceId={workspaceId} productId={product.id} />
    </fieldset>
  );
}
