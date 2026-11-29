import type { PilotProposalDto } from "../../../shared/schemas/pilot";
import type { TodayAlertDto } from "../../../shared/schemas/today";
import { GRADES, type Grade } from "../../components/AlertGrade";

const PROPOSAL_GRADE: Record<PilotProposalDto["ruleType"], Grade> = {
  scale_winner: "ok",
  duplicate_winner: "ok",
  pause_low_roas: "warn",
  pause_no_sales: "severe",
};

const ALERT_GRADE: Record<TodayAlertDto["severity"], Grade> = {
  error: "severe",
  warn: "watch",
};

export const proposalGrade = (ruleType: PilotProposalDto["ruleType"]): Grade =>
  PROPOSAL_GRADE[ruleType];

export const alertGrade = (severity: TodayAlertDto["severity"]): Grade =>
  ALERT_GRADE[severity];

export const gradeUrgency = (grade: Grade) => GRADES.indexOf(grade);
