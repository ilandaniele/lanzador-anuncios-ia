import { percentSign } from "../i18n/language";

export const withPercentSign = (value: string | number) =>
  `${value}${percentSign}`;
