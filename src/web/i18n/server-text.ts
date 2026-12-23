import type { TextParams } from "../../shared/schemas/text-params";
import { canFillText, fillText } from "../lib/fill-template";
import { language, locale } from "./language";
import { itemErrorTextEn, serverTextEn } from "./sections/en/server-text";

type ServerLine = { code?: string; text: string; params?: TextParams };
type ServerItemError = { error?: string; errorCode?: string };

const dateFormat = new Intl.DateTimeFormat(locale, {
  dateStyle: "long",
  timeZone: "UTC",
});

const withFormattedDate = (params: TextParams): TextParams =>
  typeof params.date === "string"
    ? { ...params, date: dateFormat.format(new Date(params.date)) }
    : params;

const templateFor = (code: string, params: TextParams = {}) =>
  serverTextEn[`${code}.${params.status}`] ?? serverTextEn[code];

export function serverText({ code, text, params = {} }: ServerLine): string {
  if (language !== "en" || code === undefined) return text;
  const template = templateFor(code, params);
  const values = withFormattedDate(params);
  return template && canFillText(template, values)
    ? fillText(template, values)
    : text;
}

export function itemErrorText({ error, errorCode }: ServerItemError) {
  const template = errorCode && itemErrorTextEn[errorCode];
  return language === "en" && template ? template : error;
}
