import { AppError } from "../../lib/errors";
import { newId } from "../../lib/ids";
import { writeAudit } from "../../repositories/audit";
import { manualAuditEntry } from "../audit-entry";
import {
  reserveSubscription,
  type SubscribeContext,
} from "./reserve-subscription";

const checkoutUrlFor = (checkoutUrl: string, subscriptionId: string) => {
  const url = new URL(checkoutUrl);
  url.searchParams.set("utm_content", subscriptionId);
  return url.toString();
};

export async function subscribeWithImpultienda(
  context: SubscribeContext,
): Promise<{ initPoint: string }> {
  const { env, scope, plan, requestId } = context;
  const { impultiendaProductId, impultiendaCheckoutUrl } = plan;
  if (
    !impultiendaProductId ||
    !impultiendaCheckoutUrl ||
    !URL.canParse(impultiendaCheckoutUrl)
  ) {
    throw new AppError(503, "BILLING_UNAVAILABLE");
  }

  const subscriptionId = newId();
  await reserveSubscription(context, "impultienda", subscriptionId);
  await writeAudit(
    env.DB,
    manualAuditEntry(scope, requestId, {
      action: "billing.subscription.create",
      objectType: "subscription",
      detail: { planId: plan.id },
    }),
  );
  return { initPoint: checkoutUrlFor(impultiendaCheckoutUrl, subscriptionId) };
}
