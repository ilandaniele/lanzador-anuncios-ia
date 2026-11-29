import { describe, expect, it } from "vitest";
import { PILOT_RULE_TYPES } from "../../src/shared/constants";
import { TODAY_ALERT_SEVERITIES } from "../../src/shared/schemas/today";
import { alertGrade, proposalGrade } from "../../src/web/features/today/grade";

describe("proposalGrade", () => {
  it.each([
    ["scale_winner", "ok"],
    ["duplicate_winner", "ok"],
    ["pause_low_roas", "warn"],
    ["pause_no_sales", "severe"],
  ] as const)("grades %s as %s", (ruleType, grade) => {
    expect(proposalGrade(ruleType)).toBe(grade);
  });

  it("grades every rule type", () => {
    for (const ruleType of PILOT_RULE_TYPES)
      expect(proposalGrade(ruleType)).toBeDefined();
  });
});

describe("alertGrade", () => {
  it.each([
    ["error", "severe"],
    ["warn", "watch"],
  ] as const)("grades %s as %s", (severity, grade) => {
    expect(alertGrade(severity)).toBe(grade);
  });

  it("grades every severity", () => {
    for (const severity of TODAY_ALERT_SEVERITIES)
      expect(alertGrade(severity)).toBeDefined();
  });
});
