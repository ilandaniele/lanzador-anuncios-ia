import { useEffect, useState } from "react";
import { adsManagerUrl } from "../../../shared/ads-manager-url";
import type { PilotProposalDto } from "../../../shared/schemas/pilot";
import type { TodayAccountDto } from "../../../shared/schemas/today";
import { Button, buttonClass } from "../../components/Button";
import { t } from "../../i18n/es-AR";
import { ApproveDialog } from "../pilot/ApproveDialog";
import { ApprovedStamp } from "../pilot/ApprovedStamp";
import { isApproved, proposalTitle } from "../pilot/proposal-model";
import { useSettleProposal } from "../pilot/use-proposal-decisions";

const SETTLE_MS = 2000;

type ProposalRowProps = {
  workspaceId: string;
  proposal: PilotProposalDto;
  account: TodayAccountDto | undefined;
  canDecide: boolean;
};

export function ProposalRow({
  workspaceId,
  proposal,
  account,
  canDecide,
}: ProposalRowProps) {
  const [approving, setApproving] = useState(false);
  const settle = useSettleProposal(workspaceId);
  const approved = isApproved(proposal);
  const metaUrl = adsManagerUrl(
    account?.metaId ?? null,
    proposal.level,
    proposal.objectId,
  );
  const actionLabel = t(`hoy.proposalAction.${proposal.action}`);

  useEffect(() => {
    if (!approved) return;
    const timer = setTimeout(() => settle(proposal.id), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [approved, proposal.id, settle]);

  return (
    <>
      <div className="min-w-0 flex-[1_1_16rem]">
        <p className="font-medium">{proposalTitle(proposal)}</p>
        <p className="text-ink-muted">
          {proposal.objectName}
          {account && ` · ${account.name}`}
        </p>
        {proposal.explanation && (
          <p className="mt-1 max-w-prose text-sm text-ink-muted">
            {proposal.explanation}
          </p>
        )}
        {approved && <ApprovedStamp decidedAt={proposal.decidedAt} />}
      </div>
      {!approved && (
        <div className="flex flex-wrap items-center gap-2">
          {canDecide && (
            <Button
              variant="secondary"
              aria-label={`${actionLabel} ${proposal.objectName}`}
              onClick={() => setApproving(true)}
            >
              {actionLabel}
            </Button>
          )}
          {metaUrl && (
            <a
              href={metaUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t("bulletin.actions.viewInMeta")} ${proposal.objectName}`}
              className={buttonClass("ghost")}
            >
              {t("bulletin.actions.viewInMeta")}
            </a>
          )}
        </div>
      )}
      {approving && !approved && (
        <ApproveDialog
          workspaceId={workspaceId}
          proposal={proposal}
          account={account}
          onClose={() => setApproving(false)}
        />
      )}
    </>
  );
}
