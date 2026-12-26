import { z } from "zod";
import {
  reportLineSchema,
  type LaunchPlan,
} from "../../../shared/schemas/launch";
import { t } from "../../i18n/text";
import { ApiError } from "../../lib/api";
import { DraftNotSavedError } from "./use-launch-review";
import {
  blockersFromFields,
  blockersFromPlan,
  type Blocker,
} from "./blocker-steps";

export type ReviewOutcome =
  | { kind: "plan"; plan: LaunchPlan }
  | { kind: "blockers"; blockers: Blocker[] }
  | { kind: "message"; text: string; reconnect?: boolean };

const planLinesSchema = z.array(reportLineSchema).min(1);

function blockersOf({ details, fields }: ApiError): Blocker[] {
  const lines = planLinesSchema.safeParse(details?.blockers);
  return lines.success
    ? blockersFromPlan(lines.data)
    : blockersFromFields(fields ?? {});
}

export function outcomeFromError(error: unknown): ReviewOutcome | null {
  if (error instanceof DraftNotSavedError)
    return { kind: "message", text: t("launcher.review.saveFailed") };
  if (!(error instanceof ApiError)) return null;
  switch (error.code) {
    case "BLOCKERS":
      return { kind: "blockers", blockers: blockersOf(error) };
    case "PLAN_CHANGED":
      return { kind: "message", text: t("launcher.review.planChanged") };
    case "NOT_SIMULATED":
      return { kind: "message", text: t("launcher.review.needsSimulation") };
    case "META_RECONNECT_REQUIRED":
      return {
        kind: "message",
        text: t("launcher.review.reconnect"),
        reconnect: true,
      };
    default:
      return null;
  }
}
