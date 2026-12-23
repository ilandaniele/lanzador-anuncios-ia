export const LANGUAGES = ["es", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "language";
const URL_PARAM = "lang";
const DEFAULT_LANGUAGE: Language = "es";
const LOCALES: Record<Language, string> = { es: "es-AR", en: "en-US" };
const DECIMAL_SEPARATORS: Record<Language, "," | "."> = { es: ",", en: "." };
const PERCENT_SIGNS: Record<Language, string> = { es: " %", en: "%" };

const toLanguage = (value: string | null) =>
  LANGUAGES.find((language) => language === value);

function storeLanguage(next: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    return;
  }
}

function readStoredLanguage() {
  try {
    return toLanguage(localStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

function resolveLanguage(): Language {
  const requested = toLanguage(
    new URLSearchParams(window.location.search).get(URL_PARAM),
  );
  if (requested) storeLanguage(requested);
  return requested ?? readStoredLanguage() ?? DEFAULT_LANGUAGE;
}

export const language = resolveLanguage();
export const locale = LOCALES[language];
export const decimalSeparator = DECIMAL_SEPARATORS[language];
export const percentSign = PERCENT_SIGNS[language];

export function changeLanguage(next: Language) {
  storeLanguage(next);
  const url = new URL(window.location.href);
  url.searchParams.delete(URL_PARAM);
  window.history.replaceState(window.history.state, "", url);
  window.location.reload();
}
