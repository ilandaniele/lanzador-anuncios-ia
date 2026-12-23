import { createPreapproval } from "../../integrations/mercadopago/client";
import { notFound } from "../../lib/errors";
import { newId } from "../../lib/ids";
import {
  attachProviderSubscription,
  deleteSubscription,
} from "../../repositories/subscriptions";
import { manualAuditEntry } from "../audit-entry";
import {
  reserveSubscription,
  type SubscribeContext,
} from "./reserve-subscription";

export async function subscribeWithMercadoPago(
  context: SubscribeContext,
): Promise<{ initPoint: string }> {
  const { env, scope, user, plan, requestId } = context;
  if (plan.currency !== "ARS") throw notFound();

  const subscriptionId = newId();
  await reserveSubscription(context, "mercadopago", subscriptionId);

  const preapproval = await createPreapproval(env, {
    reason: `Lanzador ${plan.name}`,
    amountMinor: plan.priceMonthlyMinor,
    currency: plan.currency,
    backUrl: `${env.APP_ORIGIN}/w/${scope.workspaceId}/ajustes/facturacion`,
    payerEmail: env.MP_TEST_PAYER_EMAIL || user.email,
    externalReference: subscriptionId,
  }).catch(async (error: unknown) => {
    await deleteSubscription(env.DB, scope, subscriptionId);
    throw error;
  });
  await attachProviderSubscription(
    env.DB,
    scope,
    subscriptionId,
    preapproval.id,
    manualAuditEntry(scope, requestId, {
      action: "billing.subscription.create",
      objectType: "subscription",
      detail: { planId: plan.id },
    }),
  );
  return { initPoint: preapproval.initPoint };
}
