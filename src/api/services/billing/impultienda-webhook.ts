import type { Env } from "../../env";
import {
  approvedOrderSchema,
  impultiendaWebhookSchema,
} from "../../integrations/impultienda/schemas";
import { AppError } from "../../lib/errors";
import { verifyImpultiendaSignature } from "../../lib/impultienda-signature";
import { logEvent } from "../../lib/logger";
import { applyImpultiendaApproval } from "./impultienda-approval";
import { applyImpultiendaReversal } from "./impultienda-reversal";
import { isImpultiendaConfigured } from "./provider";

const ACKNOWLEDGED = { ok: true } as const;
const TEST_ORDER_PREFIX = "TEST-";
const REVERSAL_EVENTS = new Set(["order.refunded", "order.chargeback"]);

export type ImpultiendaWebhookInput = {
  rawBody: string;
  timestamp: string | undefined;
  signature: string | undefined;
};

const parseJsonOrUndefined = (rawBody: string): unknown => {
  try {
    return JSON.parse(rawBody);
  } catch {
    return undefined;
  }
};

const invalidPayload = (requestId: string) => {
  logEvent("warn", "billing.webhook_invalid", { requestId });
  return new AppError(400, "VALIDATION");
};

export async function handleImpultiendaWebhook(
  env: Env,
  input: ImpultiendaWebhookInput,
  requestId: string,
) {
  if (!isImpultiendaConfigured(env)) {
    throw new AppError(503, "BILLING_UNAVAILABLE");
  }
  await verifyImpultiendaSignature({
    ...input,
    secret: env.IMPULTIENDA_WEBHOOK_SECRET,
  });

  const payload = impultiendaWebhookSchema.safeParse(
    parseJsonOrUndefined(input.rawBody),
  );
  if (!payload.success) throw invalidPayload(requestId);
  const { event, test, data } = payload.data;
  if (test === true || data.order_id.startsWith(TEST_ORDER_PREFIX)) {
    return ACKNOWLEDGED;
  }
  const delivery = {
    id: `${event}:${data.order_id}`,
    provider: "impultienda",
  } as const;

  if (event === "order.approved") {
    const approved = approvedOrderSchema.safeParse(data);
    if (!approved.success) throw invalidPayload(requestId);
    return applyImpultiendaApproval(env, delivery, approved.data, requestId);
  }
  if (REVERSAL_EVENTS.has(event)) {
    return applyImpultiendaReversal(env, delivery, data, requestId);
  }
  return ACKNOWLEDGED;
}
