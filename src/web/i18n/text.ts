import { en } from "./en";
import { esAR } from "./es-AR";
import { language } from "./language";
import type { Leaves } from "./shape";

const dictionary = language === "en" ? en : esAR;

export type TextKey = Leaves<typeof esAR>;

export function t(key: TextKey): string {
  const text = key
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown>)[part],
      dictionary,
    );
  return text as string;
}
