import { locale } from "../i18n/language";

export function formatRoas(roas: number): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roas);
}
