import type { Env } from "../../env";
import type { ImpultiendaOrder } from "../../integrations/impultienda/schemas";
import { logEvent } from "../../lib/logger";
import { now } from "../../lib/time";
import { RENEWAL_SLACK_MS } from "../../../shared/billing";
import {
  applyWebhookChange,
  findImpultiendaSubscription,
  type WebhookDelivery,
} from "../../repositories/billing-webhooks";

const ACKNOWLEDGED = { ok: true } as const;

export async function applyImpultiendaReversal(
  env: Env,
  delivery: Omit<WebhookDelivery, "at">,
  order: ImpultiendaOrder,
  requestId: string,
) {
  const providerSubscriptionId = order.subscription_id ?? order.order_id;
  const row = await findImpultiendaSubscription(env.DB, {
    providerSubscriptionIds: [providerSubscriptionId],
    subscriptionId: order.tracking?.utm_content ?? null,
    planId: null,
  });
  if (!row) {
    logEvent("warn", "billing.webhook_unknown", { requestId });
    return ACKNOWLEDGED;
  }
  if (
    (row.providerSubscriptionId ?? providerSubscriptionId) !==
    providerSubscriptionId
  ) {
    logEvent("warn", "billing.webhook_mismatch", { requestId });
    return ACKNOWLEDGED;
  }

  const at = now();
  await applyWebhookChange(
    env.DB,
    { ...delivery, at },
    {
      id: row.id,
      workspaceId: row.workspaceId,
      providerSubscriptionId,
      status: "cancelled",
      paidUntil: at - RENEWAL_SLACK_MS,
      at,
    },
    {
      workspaceId: row.workspaceId,
      actorUserId: null,
      actorType: "system",
      origin: "system",
      action: "billing.subscription.update",
      objectType: "subscription",
      detail: { planId: row.planId, status: "cancelled" },
      requestId,
    },
  );
  return ACKNOWLEDGED;
}
