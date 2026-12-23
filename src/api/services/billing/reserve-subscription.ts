import type { BillingProvider } from "../../../shared/billing";
import type { Env } from "../../env";
import { conflict } from "../../lib/errors";
import { now } from "../../lib/time";
import { isUniqueViolation } from "../../repositories/db-errors";
import type { Scope } from "../../repositories/scope";
import {
  findPaidPlan,
  insertPendingSubscription,
  type selectOpenSubscriptions,
} from "../../repositories/subscriptions";
import type { SessionUser } from "../../types";
import { cancelOpenSubscriptions } from "./cancel-open";

export type SubscribeContext = {
  env: Env;
  scope: Scope;
  user: SessionUser;
  plan: NonNullable<Awaited<ReturnType<typeof findPaidPlan>>>;
  open: Awaited<ReturnType<typeof selectOpenSubscriptions>>;
  requestId: string;
};

export async function reserveSubscription(
  { env, scope, user, plan, open, requestId }: SubscribeContext,
  provider: BillingProvider,
  id: string,
): Promise<void> {
  await cancelOpenSubscriptions(env, scope, requestId, open);
  try {
    await insertPendingSubscription(env.DB, {
      id,
      workspaceId: scope.workspaceId,
      planId: plan.id,
      provider,
      amountMinor: plan.priceMonthlyMinor,
      currency: plan.currency,
      createdBy: user.id,
      at: now(),
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw conflict("SUBSCRIPTION_ACTIVE");
    throw error;
  }
}
