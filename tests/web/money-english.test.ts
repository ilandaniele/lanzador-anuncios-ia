import { beforeAll, describe, expect, it, vi } from "vitest";

type Money = typeof import("../../src/web/lib/money");

describe("money in English", () => {
  let money: Money;

  beforeAll(async () => {
    localStorage.setItem("language", "en");
    vi.resetModules();
    money = await import("../../src/web/lib/money");
    localStorage.clear();
  });

  it.each([
    ["1,234.50", 123450],
    ["1,234", 123400],
    ["12.50", 1250],
    ["12,50", 1250],
  ])("parses %s", (text, minor) => {
    expect(money.parseMoneyToMinor(text)).toBe(minor);
  });

  it("round-trips the value shown in an input", () => {
    expect(money.formatMinorForInput(123450)).toBe("1234.50");
    expect(money.formatMoney(123450)).toBe("$1,234.50");
  });
});
