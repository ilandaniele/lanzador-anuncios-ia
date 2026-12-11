import type { Env } from "../../env";
import {
  impultiendaSubscriptionWebhookSchema,
  type ImpultiendaSubscription,
} from "../../integrations/impultienda/schemas";
import { AppError } from "../../lib/errors";
import { verifyImpultiendaBodySignature } from "../../lib/impultienda-signature";
import { logEvent } from "../../lib/logger";
import { DAY_MS, now } from "../../lib/time";
import type { SubscriptionStatus } from "../../../shared/billing";
import {
  applyWebhookChange,
  findImpultiendaSubscription,
  findPlansByImpultiendaProducts,
} from "../../repositories/billing-webhooks";
import { isImpultiendaConfigured } from "./provider";

const ACKNOWLEDGED = { ok: true } as const;
const NOT_MAPPED = { ok: false, reason: "product_not_mapped" } as const;
const FALLBACK_PERIOD_MS = 31 * DAY_MS;

const STATUS_BY_EVENT: Record<string, SubscriptionStatus> = {
  "subscription.activated": "authorized",
  "subscription.renewed": "authorized",
  "subscription.canceled": "cancelled",
};

export type ImpultiendaSubscriptionInput = {
  rawBody: string;
  signature: string | undefined;
};

const parseJsonOrUndefined = (rawBody: string): unknown => {
  try {
    return JSON.parse(rawBody);
  } catch {
    return undefined;
  }
};

const paidUntilFor = (
  status: SubscriptionStatus,
  subscription: ImpultiendaSubscription,
  previousPaidUntil: number | null,
  at: number,
) => {
  if (status === "cancelled") return null;
  const periodEnd = subscription.current_period_end
    ? Date.parse(subscription.current_period_end)
    : Math.max(at, previousPaidUntil ?? 0) + FALLBACK_PERIOD_MS;
  return Math.max(periodEnd, previousPaidUntil ?? 0);
};

export async function handleImpultiendaSubscriptionWebhook(
  env: Env,
  input: ImpultiendaSubscriptionInput,
  requestId: string,
) {
  if (!isImpultiendaConfigured(env)) {
    throw new AppError(503, "BILLING_UNAVAILABLE");
  }
  await verifyImpultiendaBodySignature({
    ...input,
    secret: env.IMPULTIENDA_SUBSCRIPTION_SECRET,
  });

  const payload = impultiendaSubscriptionWebhookSchema.safeParse(
    parseJsonOrUndefined(input.rawBody),
  );
  if (!payload.success) {
    logEvent("warn", "billing.webhook_invalid", { requestId });
    throw new AppError(400, "VALIDATION");
  }
  const { event, test, data } = payload.data;
  const status = STATUS_BY_EVENT[event];
  if (test === true || !status) return ACKNOWLEDGED;

  const [plan] = await findPlansByImpultiendaProducts(env.DB, [
    data.product_id,
  ]);
  if (!plan) return NOT_MAPPED;

  const row = await findImpultiendaSubscription(env.DB, {
    providerSubscriptionIds: [data.subscription_id, data.order_id].filter(
      (id): id is string => Boolean(id),
    ),
    subscriptionId: null,
    planId: null,
  });
  if (!row) {
    logEvent("warn", "billing.webhook_unknown", { requestId });
    return ACKNOWLEDGED;
  }
  if (row.planId !== plan.id || row.status === "cancelled") {
    logEvent("warn", "billing.webhook_mismatch", { requestId });
    return ACKNOWLEDGED;
  }

  const at = now();
  await applyWebhookChange(
    env.DB,
    {
      id: `${event}:${data.subscription_id}:${data.current_period_end ?? ""}`,
      provider: "impultienda",
      at,
    },
    {
      id: row.id,
      workspaceId: row.workspaceId,
      providerSubscriptionId: data.subscription_id,
      status,
      paidUntil: paidUntilFor(status, data, row.paidUntil, at),
      at,
    },
    {
      workspaceId: row.workspaceId,
      actorUserId: null,
      actorType: "system",
      origin: "system",
      action: "billing.subscription.update",
      objectType: "subscription",
      detail: { planId: row.planId, status },
      requestId,
    },
  );
  return ACKNOWLEDGED;
}
