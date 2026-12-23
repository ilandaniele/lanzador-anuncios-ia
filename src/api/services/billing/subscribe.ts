import type { PaidPlanId } from "../../../shared/billing";
import type { Env } from "../../env";
import { AppError, conflict, notFound } from "../../lib/errors";
import type { Scope } from "../../repositories/scope";
import {
  findPaidPlan,
  selectOpenSubscriptions,
} from "../../repositories/subscriptions";
import type { SessionUser } from "../../types";
import { expireLapsedSubscriptions } from "./expire-lapsed";
import { billingProvider, isBillingConfigured } from "./provider";
import { subscribeWithImpultienda } from "./subscribe-impultienda";
import { subscribeWithMercadoPago } from "./subscribe-mercadopago";

export async function subscribeToPlan(
  env: Env,
  scope: Scope,
  user: SessionUser,
  planId: PaidPlanId,
  requestId: string,
): Promise<{ initPoint: string }> {
  if (!isBillingConfigured(env)) throw new AppError(503, "BILLING_UNAVAILABLE");
  await expireLapsedSubscriptions(env.DB, scope, requestId);
  const open = await selectOpenSubscriptions(env.DB, scope);
  if (open.some(({ status }) => status !== "pending")) {
    throw conflict("SUBSCRIPTION_ACTIVE");
  }
  const plan = await findPaidPlan(env.DB, planId);
  if (!plan) throw notFound();

  const context = { env, scope, user, plan, open, requestId };
  return billingProvider(env) === "impultienda"
    ? subscribeWithImpultienda(context)
    : subscribeWithMercadoPago(context);
}
