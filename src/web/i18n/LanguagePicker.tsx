import { Select } from "../components/Select";
import { LANGUAGES, changeLanguage, language } from "./language";
import { t } from "./text";

const NATIVE_NAMES: Record<(typeof LANGUAGES)[number], string> = {
  es: "Español",
  en: "English",
};
const options = LANGUAGES.map((value) => ({
  value,
  label: NATIVE_NAMES[value],
}));

export function LanguagePicker() {
  return (
    <Select
      label={t("account.language")}
      options={options}
      value={language}
      onChange={(event) => {
        const next = LANGUAGES.find((value) => value === event.target.value);
        if (next) changeLanguage(next);
      }}
    />
  );
}
