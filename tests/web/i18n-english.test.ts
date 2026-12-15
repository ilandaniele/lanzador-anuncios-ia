import { describe, expect, it } from "vitest";
import { en } from "../../src/web/i18n/en";
import { esAR } from "../../src/web/i18n/es-AR";

const SPANISH_ONLY_CHARACTERS = /[áéíóúñ¿¡]/i;
const PLACEHOLDER = /\{[^}]+\}/g;
const ALLOWED_SPANISH_LEAVES: string[] = [];

function flatten(node: unknown, path = ""): Record<string, string> {
  if (typeof node === "string") return { [path]: node };
  return Object.entries(node as Record<string, unknown>).reduce(
    (leaves, [key, child]) => ({
      ...leaves,
      ...flatten(child, path ? `${path}.${key}` : key),
    }),
    {},
  );
}

const placeholdersOf = (text: string) => (text.match(PLACEHOLDER) ?? []).sort();

const spanishLeaves = flatten(esAR);
const englishLeaves = flatten(en);

describe("english dictionary", () => {
  it("has exactly the same leaf keys as the spanish dictionary", () => {
    expect(Object.keys(englishLeaves).sort()).toEqual(
      Object.keys(spanishLeaves).sort(),
    );
  });

  it("keeps the same placeholders for every key", () => {
    const mismatches = Object.entries(spanishLeaves)
      .filter(
        ([key, text]) =>
          placeholdersOf(text).join() !==
          placeholdersOf(englishLeaves[key] ?? "").join(),
      )
      .map(([key]) => key);
    expect(mismatches).toEqual([]);
  });

  it("has no empty text", () => {
    const empty = Object.entries(englishLeaves)
      .filter(([, text]) => text.trim() === "")
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it("has no spanish-only characters outside the allow-list", () => {
    const spanish = Object.entries(englishLeaves)
      .filter(
        ([key, text]) =>
          SPANISH_ONLY_CHARACTERS.test(text) &&
          !ALLOWED_SPANISH_LEAVES.includes(key),
      )
      .map(([key]) => key);
    expect(spanish).toEqual([]);
  });
});
