import { Link } from "react-router";
import {
  PENDING_COUNT_CAP,
  type TodayResponse,
} from "../../../shared/schemas/today";
import { AlertGrade } from "../../components/AlertGrade";
import { buttonClass } from "../../components/Button";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { useCanDecide } from "../pilot/use-can-decide";
import { buildActionItems } from "./action-items";
import { AlertRow } from "./AlertRow";
import { BulletinSection } from "./BulletinSection";
import { ProposalRow } from "./ProposalRow";
import { SectionLink } from "./SectionLink";

type ActionListProps = { workspaceId: string; today: TodayResponse };

const SEVERITY_LABEL = {
  error: "bulletin.actions.alertError",
  warn: "bulletin.actions.alertWarn",
} as const;

const pendingLabel = (pendingCount: number) =>
  pendingCount >= PENDING_COUNT_CAP
    ? `${PENDING_COUNT_CAP - 1}+`
    : pendingCount;

export function ActionList({ workspaceId, today }: ActionListProps) {
  const { accounts, alerts, proposals } = today;
  const canDecide = useCanDecide(workspaceId);
  const items = buildActionItems(alerts, proposals.top);
  const accountByMetaId = new Map(
    accounts.map((account) => [account.metaId, account]),
  );

  return (
    <BulletinSection
      title={t("bulletin.actions.title")}
      aside={
        <SectionLink to={workspacePath(workspaceId, "piloto")}>
          {t("bulletin.actions.configure")}
        </SectionLink>
      }
    >
      {items.length === 0 ? (
        <p className="py-8 text-center text-ink-muted">
          {t("bulletin.actions.empty")}
        </p>
      ) : (
        <ul className="divide-y divide-hairline">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:gap-4"
            >
              <AlertGrade
                grade={item.grade}
                label={
                  item.kind === "alert"
                    ? t(SEVERITY_LABEL[item.alert.severity])
                    : undefined
                }
                className="w-32 shrink-0 self-start"
              />
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-3">
                {item.kind === "alert" ? (
                  <AlertRow workspaceId={workspaceId} alert={item.alert} />
                ) : (
                  <ProposalRow
                    workspaceId={workspaceId}
                    proposal={item.proposal}
                    account={accountByMetaId.get(item.proposal.adAccountId)}
                    canDecide={canDecide}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {proposals.pendingCount > 0 && (
        <Link
          to={workspacePath(workspaceId, "piloto")}
          className={buttonClass("ghost", "mt-2 -ml-4 self-start")}
        >
          {t("bulletin.actions.morePending")} (
          {pendingLabel(proposals.pendingCount)})
        </Link>
      )}
    </BulletinSection>
  );
}
