import type { PilotProposalDto } from "../../../shared/schemas/pilot";
import type { TodayAlertDto } from "../../../shared/schemas/today";
import type { Grade } from "../../components/AlertGrade";
import { alertGrade, gradeUrgency, proposalGrade } from "./grade";

export type ActionItem =
  | { kind: "alert"; key: string; grade: Grade; alert: TodayAlertDto }
  | { kind: "proposal"; key: string; grade: Grade; proposal: PilotProposalDto };

export const buildActionItems = (
  alerts: TodayAlertDto[],
  proposals: PilotProposalDto[],
): ActionItem[] =>
  [
    ...alerts.map((alert): ActionItem => ({
      kind: "alert",
      key: `alert-${alert.kind}-${alert.objectId}`,
      grade: alertGrade(alert.severity),
      alert,
    })),
    ...proposals.map((proposal): ActionItem => ({
      kind: "proposal",
      key: `proposal-${proposal.id}`,
      grade: proposalGrade(proposal.ruleType),
      proposal,
    })),
  ].sort((a, b) => gradeUrgency(b.grade) - gradeUrgency(a.grade));
