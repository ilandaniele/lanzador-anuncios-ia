import type { Env } from "../../env";
import { AppError, conflict, notFound } from "../../lib/errors";
import type { Scope } from "../../repositories/scope";
import { selectOpenSubscriptions } from "../../repositories/subscriptions";
import { cancelOpenSubscriptions } from "./cancel-open";
import { expireLapsedSubscriptions } from "./expire-lapsed";
import { isBillingConfigured } from "./provider";

const isAuthorizedAtImpultienda = ({
  provider,
  status,
}: Awaited<ReturnType<typeof selectOpenSubscriptions>>[number]) =>
  provider === "impultienda" && status !== "pending";

export async function cancelSubscriptions(
  env: Env,
  scope: Scope,
  requestId: string,
): Promise<void> {
  if (!isBillingConfigured(env)) throw new AppError(503, "BILLING_UNAVAILABLE");
  const expired = await expireLapsedSubscriptions(env.DB, scope, requestId);
  const open = await selectOpenSubscriptions(env.DB, scope);
  if (open.length === 0) {
    if (expired > 0) return;
    throw notFound();
  }
  if (open.some(isAuthorizedAtImpultienda)) {
    throw conflict("CANCEL_AT_PROVIDER");
  }
  await cancelOpenSubscriptions(env, scope, requestId, open);
}
