import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../../src/api/app";
import {
  mapStarterToImpultienda,
  signImpultiendaSubscription,
  STARTER_PRICE_MINOR,
  STARTER_PRODUCT_ID,
} from "../../helpers/impultienda";
import { readEnvelope, testEnv } from "../pipeline/helpers";
import {
  addSubscription,
  auditActions,
  DAY,
  expiredTrial,
  seedWorkspace,
  subscriptionRows,
  workspaceRow,
} from "./helpers";

const app = createApp();
const PATH = "/api/billing/impultienda/subscriptions";
let providerSubscriptionId = "";

type Overrides = {
  productId?: string;
  subscriptionId?: string;
  orderId?: string | null;
  periodEnd?: number | null;
};

const payload = (
  event: string,
  {
    productId = STARTER_PRODUCT_ID,
    subscriptionId = providerSubscriptionId,
    orderId = null,
    periodEnd = Date.now() + 30 * DAY,
  }: Overrides = {},
  extra: Record<string, unknown> = {},
) => ({
  event,
  sent_at: new Date().toISOString(),
  data: {
    subscription_id: subscriptionId,
    processor_subscription_id: "proc-1",
    store_id: "store-1",
    product_id: productId,
    product_name: "Starter",
    order_id: orderId,
    customer_email: "buyer@example.com",
    status: "active",
    amount: STARTER_PRICE_MINOR / 100,
    currency: "USD",
    billing_interval: "month",
    billing_interval_count: 1,
    current_period_end:
      periodEnd === null ? null : new Date(periodEnd).toISOString(),
  },
  ...extra,
});

async function deliver(
  body: unknown,
  {
    env,
    headers,
  }: { env?: Parameters<typeof testEnv>[0]; headers?: object } = {},
) {
  const raw = typeof body === "string" ? body : JSON.stringify(body);
  return app.request(
    PATH,
    {
      method: "POST",
      headers: { ...(await signImpultiendaSubscription(raw)), ...headers },
      body: raw,
    },
    testEnv(env),
  );
}

const boundSubscription = async (
  overrides: Parameters<typeof addSubscription>[1] = {},
) => {
  const { workspace } = await seedWorkspace(expiredTrial());
  const row = await addSubscription(workspace.id, {
    status: "authorized",
    provider: "impultienda",
    providerSubscriptionId,
    amountMinor: STARTER_PRICE_MINOR,
    currency: "USD",
    paidUntil: Date.now() + 2 * DAY,
    ...overrides,
  });
  return { workspace, row };
};

beforeEach(async () => {
  providerSubscriptionId = crypto.randomUUID();
  await mapStarterToImpultienda();
});

describe("POST /api/billing/impultienda/subscriptions", () => {
  it("extends paidUntil to current_period_end on a renewal", async () => {
    const { workspace } = await boundSubscription();
    const periodEnd = Date.now() + 32 * DAY;

    const response = await deliver(
      payload("subscription.renewed", { periodEnd }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized", paidUntil: periodEnd },
    ]);
    expect((await workspaceRow(workspace.id)).planId).toBe("starter");
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toMatchObject([
      { actorUserId: null, actorType: "system", origin: "system" },
    ]);
  });

  it("activates a pending row bound to the starting order", async () => {
    const { workspace } = await boundSubscription({
      status: "pending",
      providerSubscriptionId: "ORD-9",
      paidUntil: null,
    });
    const periodEnd = Date.now() + 30 * DAY;

    await deliver(
      payload("subscription.activated", { orderId: "ORD-9", periodEnd }),
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized", paidUntil: periodEnd },
    ]);
  });

  it("falls back to 31 days past the current paidUntil without a period end", async () => {
    const paidUntil = Date.now() + 2 * DAY;
    const { workspace } = await boundSubscription({ paidUntil });

    await deliver(payload("subscription.renewed", { periodEnd: null }));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { paidUntil: paidUntil + 31 * DAY },
    ]);
  });

  it("never shortens paidUntil", async () => {
    const paidUntil = Date.now() + 40 * DAY;
    const { workspace } = await boundSubscription({ paidUntil });

    await deliver(
      payload("subscription.renewed", { periodEnd: Date.now() + 30 * DAY }),
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([{ paidUntil }]);
  });

  it("cancels and keeps access until the paid period ends", async () => {
    const paidUntil = Date.now() + 12 * DAY;
    const { workspace } = await boundSubscription({ paidUntil });

    await deliver(payload("subscription.canceled"));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled", paidUntil },
    ]);
    expect((await workspaceRow(workspace.id)).planId).toBe("starter");
  });

  it("applies a resent renewal once", async () => {
    const { workspace } = await boundSubscription();
    const body = payload("subscription.renewed");

    await deliver(body);
    const response = await deliver(body);

    expect(response.status).toBe(200);
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toHaveLength(1);
  });

  it("does not reopen a cancelled row", async () => {
    const { workspace } = await boundSubscription({ status: "cancelled" });

    await deliver(payload("subscription.renewed"));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled" },
    ]);
  });

  it.each([
    ["a payment failure", () => payload("subscription.payment_failed")],
    ["a test event", () => payload("subscription.renewed", {}, { test: true })],
  ])("acknowledges %s without changes", async (_label, body) => {
    const { workspace } = await boundSubscription();
    const [before] = await subscriptionRows(workspace.id);

    const response = await deliver(body());

    expect(response.status).toBe(200);
    expect(await subscriptionRows(workspace.id)).toEqual([before]);
  });

  it("acknowledges an unknown subscription", async () => {
    const response = await deliver(
      payload("subscription.renewed", { subscriptionId: "unknown" }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("answers product_not_mapped for an unknown product", async () => {
    const { workspace } = await boundSubscription();
    const [before] = await subscriptionRows(workspace.id);

    const response = await deliver(
      payload("subscription.renewed", { productId: "other" }),
    );

    expect(await response.json()).toEqual({
      ok: false,
      reason: "product_not_mapped",
    });
    expect(await subscriptionRows(workspace.id)).toEqual([before]);
  });

  it("answers 401 to a bad signature", async () => {
    const { workspace } = await boundSubscription();
    const [before] = await subscriptionRows(workspace.id);
    const raw = JSON.stringify(payload("subscription.renewed"));

    const response = await deliver(raw, {
      headers: await signImpultiendaSubscription(raw, "wrong"),
    });

    expect(response.status).toBe(401);
    expect(await subscriptionRows(workspace.id)).toEqual([before]);
  });

  it("answers 400 to a payload without subscription id", async () => {
    const response = await deliver(
      JSON.stringify({ event: "subscription.renewed", data: {} }),
    );

    expect(response.status).toBe(400);
    expect((await readEnvelope(response)).code).toBe("VALIDATION");
  });

  it("answers 503 when the subscription secret is missing", async () => {
    const response = await deliver(payload("subscription.renewed"), {
      env: { IMPULTIENDA_SUBSCRIPTION_SECRET: undefined },
    });

    expect(response.status).toBe(503);
    expect((await readEnvelope(response)).code).toBe("BILLING_UNAVAILABLE");
  });
});
