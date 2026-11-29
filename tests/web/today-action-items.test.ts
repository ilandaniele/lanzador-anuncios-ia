import { describe, expect, it } from "vitest";
import type { PilotProposalDto } from "../../src/shared/schemas/pilot";
import type { TodayAlertDto } from "../../src/shared/schemas/today";
import { buildActionItems } from "../../src/web/features/today/action-items";

const alert = (
  severity: TodayAlertDto["severity"],
  objectId: string,
): TodayAlertDto => ({
  kind: "token_expiring",
  severity,
  text: objectId,
  objectId,
});

const proposal = (
  id: string,
  ruleType: PilotProposalDto["ruleType"],
): PilotProposalDto => ({
  id,
  runId: "run",
  ruleType,
  action: ruleType === "scale_winner" ? "scale" : "pause",
  adAccountId: "act_1",
  level: "campaign",
  objectId: id,
  objectName: id,
  evidence: {},
  currentBudgetMinor: null,
  proposedBudgetMinor: null,
  percent: null,
  explanation: null,
  status: "pending",
  resultMessage: null,
  launchId: null,
  decidedAt: null,
  expiresAt: "2026-01-02T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
});

describe("buildActionItems", () => {
  it("orders items from most to least urgent grade", () => {
    const items = buildActionItems(
      [alert("warn", "w1"), alert("error", "e1")],
      [proposal("scale", "scale_winner"), proposal("low", "pause_low_roas")],
    );

    expect(items.map(({ grade }) => grade)).toEqual([
      "severe",
      "warn",
      "watch",
      "ok",
    ]);
  });

  it("keeps the incoming order inside the same grade, alerts first", () => {
    const items = buildActionItems(
      [alert("error", "e1")],
      [proposal("none", "pause_no_sales")],
    );

    expect(items.map(({ key }) => key)).toEqual([
      "alert-token_expiring-e1",
      "proposal-none",
    ]);
  });

  it("returns nothing when there is nothing to do", () => {
    expect(buildActionItems([], [])).toEqual([]);
  });
});
