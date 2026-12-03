import {
  draftFromLandingRequestSchema,
  type ProductDraft,
} from "../../../shared/schemas/products";
import { Button } from "../../components/Button";
import { t } from "../../i18n/es-AR";
import { ApiError } from "../../lib/api";
import { budgetExhaustedReason } from "../ai/budget-reason";
import { useCanEdit } from "./use-can-edit";
import { useDraftFromLanding } from "./use-products";

type DraftFromLandingProps = {
  workspaceId: string;
  landingUrl: string;
  onDraft: (draft: ProductDraft) => void;
};

const isUnreadable = (error: unknown) =>
  error instanceof ApiError && error.code === "LANDING_UNREADABLE";

const failureMessage = (error: unknown) =>
  budgetExhaustedReason(error) ??
  t(isUnreadable(error) ? "products.draft.unreadable" : "errors.generic");

export function DraftFromLanding({
  workspaceId,
  landingUrl,
  onDraft,
}: DraftFromLandingProps) {
  const canEdit = useCanEdit(workspaceId);
  const draft = useDraftFromLanding(workspaceId);
  const url = landingUrl.trim();
  const validUrl = draftFromLandingRequestSchema.safeParse({
    landingUrl: url,
  }).success;
  const blockedReason = !canEdit
    ? t("products.draft.cannotEdit")
    : !validUrl
      ? t("products.draft.needsUrl")
      : undefined;

  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button
          variant="secondary"
          loading={draft.isPending}
          loadingLabel={t("products.draft.working")}
          disabledReason={blockedReason}
          onClick={() => draft.mutate(url, { onSuccess: onDraft })}
        >
          {t("products.draft.action")}
        </Button>
      </div>
      {draft.isError && (
        <p role="alert" className="text-loss">
          {failureMessage(draft.error)}
        </p>
      )}
      {draft.isSuccess && (
        <p role="status" className="text-ink-muted">
          {t("products.draft.done")}
        </p>
      )}
    </div>
  );
}
