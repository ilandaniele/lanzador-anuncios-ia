import { describe, expect, it } from "vitest";
import { accountProblemText } from "../../../src/api/services/today/account-status";

describe("accountProblemText", () => {
  it("explains a known Meta status in plain words", () => {
    expect(accountProblemText("Tienda", 3)).toBe(
      "La cuenta Tienda tiene un pago pendiente con Meta",
    );
    expect(accountProblemText("Tienda", 2)).toBe(
      "La cuenta Tienda está deshabilitada por Meta",
    );
  });

  it("falls back to the raw code for an unknown status", () => {
    expect(accountProblemText("Tienda", 999)).toBe(
      "La cuenta Tienda tiene problemas (estado 999)",
    );
  });
});
