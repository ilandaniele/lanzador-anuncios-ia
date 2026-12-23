import { trialDaysLeft } from "../../../shared/billing";
import type { ErrorCode } from "../../../shared/errors";
import { locale } from "../../i18n/language";
import { t, type TextKey } from "../../i18n/text";
import { ApiError } from "../../lib/api";
import { fillText } from "../../lib/fill-template";

const MESSAGE_KEYS: Partial<Record<ErrorCode, TextKey>> = {
  SUBSCRIPTION_ACTIVE: "billing.alreadyActive",
  CANCEL_AT_PROVIDER: "billing.cancelAtProvider",
};

export { fillText };

const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "long" });

export const formatBillingDate = (isoDate: string) =>
  dateFormat.format(new Date(isoDate));

export function billingErrorMessage(error: unknown): string {
  const key = error instanceof ApiError ? MESSAGE_KEYS[error.code] : undefined;
  return t(key ?? "billing.error");
}

export function trialMessage(trialEndsAt: string, nowMs = Date.now()): string {
  const days = trialDaysLeft(Date.parse(trialEndsAt), nowMs);
  return days > 0
    ? fillText(t("billing.trialDaysLeft"), { days })
    : t("billing.trialEnded");
}
