import { describe, expect, it } from "vitest";
import {
  finalReply,
  FALLBACK_REPLY,
} from "../../../src/api/services/chat/final-reply";

describe("finalReply", () => {
  it("keeps a normal sentence, trimmed", () => {
    expect(finalReply("  Tus mejores anuncios son A y B.  ")).toBe(
      "Tus mejores anuncios son A y B.",
    );
  });

  it.each(["", "   ", "[]", "[ ]", "{}", '[{"adId":"1"}]', '{"error":"x"}'])(
    "replaces empty or raw JSON reply %j with the fallback",
    (text) => {
      expect(finalReply(text)).toBe(FALLBACK_REPLY);
    },
  );

  it("keeps text that only starts with a bracket but is not JSON", () => {
    expect(finalReply("[Nota] No hay anuncios con gasto.")).toBe(
      "[Nota] No hay anuncios con gasto.",
    );
  });
});
