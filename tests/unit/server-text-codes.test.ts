import { describe, expect, it } from "vitest";
import { CHECK_TEXTS } from "../../src/api/services/launch/verify-checks";
import { ACCOUNT_STATUS_REASONS } from "../../src/api/services/today/account-status";
import { PLAN_LINE_CODES } from "../../src/shared/schemas/launch";
import { TODAY_ALERT_CODES } from "../../src/shared/schemas/today";
import { serverTextEn } from "../../src/web/i18n/sections/en/server-text";

describe("English templates for every code the server emits", () => {
  it.each(PLAN_LINE_CODES)("plan line %s", (code) => {
    expect(serverTextEn[code]).toBeTruthy();
  });

  it.each(TODAY_ALERT_CODES)("today alert %s", (code) => {
    expect(serverTextEn[code]).toBeTruthy();
  });

  it.each(Object.keys(CHECK_TEXTS))("check %s", (code) => {
    expect(serverTextEn[code]).toBeTruthy();
  });

  it.each(Object.keys(ACCOUNT_STATUS_REASONS))(
    "account status %s",
    (status) => {
      expect(serverTextEn[`account_problem.${status}`]).toBeTruthy();
    },
  );
});
