import { beforeAll, describe, expect, it, vi } from "vitest";

type ServerText = typeof import("../../src/web/i18n/server-text");

async function loadIn(language: "es" | "en") {
  localStorage.setItem("language", language);
  vi.resetModules();
  const loaded = await import("../../src/web/i18n/server-text");
  localStorage.clear();
  return { loaded };
}

describe("serverText in Spanish", () => {
  let spanish: ServerText;

  beforeAll(async () => {
    spanish = (await loadIn("es")).loaded;
  });

  it("returns the server text untouched", () => {
    expect(
      spanish.serverText({
        code: "TOO_MANY_ITEMS",
        text: "El plan permite hasta 3 anuncios por lanzamiento",
        params: { max: 3 },
      }),
    ).toBe("El plan permite hasta 3 anuncios por lanzamiento");
  });

  it("keeps the item error from the server", () => {
    expect(
      spanish.itemErrorText({
        error: "El creativo no terminó",
        errorCode: "CREATIVE_NOT_READY",
      }),
    ).toBe("El creativo no terminó");
  });
});

describe("serverText in English", () => {
  let english: ServerText;

  beforeAll(async () => {
    english = (await loadIn("en")).loaded;
  });

  it("fills the template of the code with the params", () => {
    expect(
      english.serverText({
        code: "TOO_MANY_ITEMS",
        text: "El plan permite hasta 3 anuncios por lanzamiento",
        params: { max: 3 },
      }),
    ).toBe("The plan allows up to 3 ads per launch");
  });

  it("names the ad in lines about an item", () => {
    expect(
      english.serverText({
        code: "CREATIVE_NOT_READY",
        text: "Video uno: El creativo no terminó",
        params: { adName: "Video uno" },
      }),
    ).toBe("Video uno: The creative is not finished");
  });

  it("formats the date param with the locale", () => {
    expect(
      english.serverText({
        code: "token_expiring",
        text: "El acceso de Tienda vence el 2026-03-11",
        params: { name: "Tienda", date: "2026-03-11T23:30:00.000Z" },
      }),
    ).toBe("The access for Tienda expires on March 11, 2026");
  });

  it("picks the template of the Meta account status", () => {
    const line = (status: number) => ({
      code: "account_problem",
      text: "La cuenta Tienda ...",
      params: { name: "Tienda", status },
    });

    expect(english.serverText(line(3))).toBe(
      "The account Tienda has a pending payment with Meta",
    );
    expect(english.serverText(line(999))).toBe(
      "The account Tienda has problems (status 999)",
    );
  });

  it("translates a check by its code alone", () => {
    expect(
      english.serverText({
        code: "CAMPAIGN_PAUSED",
        text: "La campaña está pausada",
      }),
    ).toBe("The campaign is paused");
  });

  it("falls back to the server text for an unknown code", () => {
    expect(english.serverText({ code: "NEW_CODE", text: "Texto nuevo" })).toBe(
      "Texto nuevo",
    );
  });

  it("falls back to the server text when a stored row has no params", () => {
    expect(
      english.serverText({
        code: "TOO_MANY_ITEMS",
        text: "El plan permite hasta 3 anuncios por lanzamiento",
      }),
    ).toBe("El plan permite hasta 3 anuncios por lanzamiento");
    expect(
      english.serverText({
        code: "launch_failed",
        text: "El lanzamiento Combo falló",
      }),
    ).toBe("El lanzamiento Combo falló");
  });

  it("falls back to the server text when the line has no code", () => {
    expect(english.serverText({ text: "Texto viejo" })).toBe("Texto viejo");
  });

  it("translates the item error by code and keeps unknown ones", () => {
    expect(
      english.itemErrorText({
        error: "Texto rechazado",
        errorCode: "MEDIA_NOT_IN_ACCOUNT",
      }),
    ).toBe("Upload it again for this account");
    expect(
      english.itemErrorText({
        error: "Texto rechazado",
        errorCode: "META_ERROR",
      }),
    ).toBe("Texto rechazado");
    expect(english.itemErrorText({ error: "Sin código" })).toBe("Sin código");
  });
});
