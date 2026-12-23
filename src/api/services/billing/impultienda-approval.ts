import type { Env } from "../../env";
import type { ApprovedOrder } from "../../integrations/impultienda/schemas";
import { logEvent } from "../../lib/logger";
import { DAY_MS, now } from "../../lib/time";
import {
  applyWebhookChange,
  findImpultiendaSubscription,
  findPlansByImpultiendaProducts,
  type WebhookDelivery,
} from "../../repositories/billing-webhooks";

const PERIOD_MS = 31 * DAY_MS;
const MINOR_UNITS_PER_MAJOR = 100;
const NOT_MAPPED = { ok: false, reason: "product_not_mapped" } as const;
const ACKNOWLEDGED = { ok: true } as const;

const productIdsByPriority = (items: ApprovedOrder["items"]) =>
  [
    ...items.filter(({ type }) => type === "main"),
    ...items.filter(({ type }) => type !== "main"),
  ].map(({ product_id: productId }) => productId);

export async function applyImpultiendaApproval(
  env: Env,
  delivery: Omit<WebhookDelivery, "at">,
  order: ApprovedOrder,
  requestId: string,
) {
  const productIds = productIdsByPriority(order.items);
  const plans = await findPlansByImpultiendaProducts(env.DB, productIds);
  const plan = productIds
    .map((productId) =>
      plans.find(
        ({ impultiendaProductId }) => impultiendaProductId === productId,
      ),
    )
    .find((candidate) => candidate !== undefined);
  if (!plan) return NOT_MAPPED;

  const providerSubscriptionId = order.subscription_id ?? order.order_id;
  const row = await findImpultiendaSubscription(env.DB, {
    providerSubscriptionIds: order.subscription_id
      ? [order.subscription_id]
      : [],
    subscriptionId: order.tracking?.utm_content ?? null,
    planId: plan.id,
  });
  if (!row) {
    logEvent("warn", "billing.webhook_unknown", { requestId });
    return ACKNOWLEDGED;
  }

  const paidEnough =
    Math.round(order.total * MINOR_UNITS_PER_MAJOR) >= plan.priceMonthlyMinor;
  const matches =
    row.planId === plan.id &&
    order.currency === plan.currency &&
    paidEnough &&
    (row.providerSubscriptionId ?? providerSubscriptionId) ===
      providerSubscriptionId;
  if (!matches) {
    logEvent("warn", "billing.webhook_mismatch", { requestId });
    return ACKNOWLEDGED;
  }
  if (row.status === "cancelled") {
    logEvent("warn", "billing.webhook_reopened_cancelled", { requestId });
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
      status: "authorized",
      paidUntil: Math.max(at, row.paidUntil ?? 0) + PERIOD_MS,
      at,
    },
    {
      workspaceId: row.workspaceId,
      actorUserId: null,
      actorType: "system",
      origin: "system",
      action: "billing.subscription.update",
      objectType: "subscription",
      detail: { planId: row.planId, status: "authorized" },
      requestId,
    },
  );
  return ACKNOWLEDGED;
}
