import { useState } from "react";
import type { AdPreviewDto } from "../../../shared/schemas/meta-campaigns";
import type { TopAdDto } from "../../../shared/schemas/metrics";
import { Button } from "../../components/Button";
import { Dialog } from "../../components/Dialog";
import { Skeleton, SkeletonRegion } from "../../components/Skeleton";
import { t } from "../../i18n/es-AR";
import { isTrustedPreviewSrc, useAdPreview } from "./use-ad-preview";

type AdPreviewDialogProps = {
  workspaceId: string;
  ad: TopAdDto;
  onClose: () => void;
};

const adCopyText = ({ title, body }: AdPreviewDto) =>
  [title, body].filter(Boolean).join("\n\n");

type CopyState = "idle" | "done" | "failed";

const COPY_LABEL = {
  idle: "metricsCharts.copyText",
  done: "metricsCharts.copyDone",
  failed: "metricsCharts.copyFailed",
} as const;

function CopyTextButton({ preview }: { preview: AdPreviewDto }) {
  const [state, setState] = useState<CopyState>("idle");
  const text = adCopyText(preview);
  if (!text) return null;
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setState("done"),
      () => setState("failed"),
    );
  return (
    <Button variant="secondary" onClick={() => void copy()}>
      <span aria-live="polite">{t(COPY_LABEL[state])}</span>
    </Button>
  );
}

function PreviewBody({
  workspaceId,
  ad,
}: Pick<AdPreviewDialogProps, "workspaceId" | "ad">) {
  const preview = useAdPreview(workspaceId, ad.adId, ad.adAccountId);

  if (preview.isPending)
    return (
      <SkeletonRegion label={t("metricsCharts.previewLoading")}>
        <Skeleton className="mx-auto h-96 w-full max-w-sm" />
      </SkeletonRegion>
    );
  if (preview.isError)
    return (
      <div className="flex flex-col items-center gap-2 py-6">
        <p role="alert" className="text-loss">
          {t("metricsCharts.previewError")}
        </p>
        <Button variant="secondary" onClick={() => void preview.refetch()}>
          {t("errors.retry")}
        </Button>
      </div>
    );
  if (!isTrustedPreviewSrc(preview.data.iframeSrc))
    return (
      <p role="alert" className="py-6 text-center text-loss">
        {t("metricsCharts.previewUnsafe")}
      </p>
    );
  return (
    <>
      <iframe
        src={preview.data.iframeSrc}
        title={t("metricsCharts.previewFrameTitle")}
        sandbox="allow-scripts allow-same-origin allow-popups"
        loading="lazy"
        className="mx-auto block h-[36rem] w-full max-w-sm border-0"
      />
      <div className="mt-4 flex justify-center">
        <CopyTextButton preview={preview.data} />
      </div>
    </>
  );
}

export function AdPreviewDialog({
  workspaceId,
  ad,
  onClose,
}: AdPreviewDialogProps) {
  return (
    <Dialog title={ad.name} onClose={onClose}>
      <PreviewBody workspaceId={workspaceId} ad={ad} />
      <div className="mt-4 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          {t("common.close")}
        </Button>
      </div>
    </Dialog>
  );
}
