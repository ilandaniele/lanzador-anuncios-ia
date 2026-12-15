import { locale } from "../../i18n/language";

const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
const numberFormat = new Intl.NumberFormat(locale);

export const formatPostDate = (isoDate: string) =>
  dateFormat.format(new Date(isoDate));

export const formatFollowers = (count: number) => numberFormat.format(count);
