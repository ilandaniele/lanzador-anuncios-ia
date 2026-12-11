import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../../src/api/app";
import { RENEWAL_SLACK_MS } from "../../../src/shared/billing";
import { billingWebhookDeliveries } from "../../../src/db/schema/billing";
import {
  mapStarterToImpultienda,
  signImpultiendaWebhook,
  STARTER_PRICE_MINOR,
  STARTER_PRODUCT_ID,
} from "../../helpers/impultienda";
import { readEnvelope, testEnv } from "../pipeline/helpers";
import {
  addSubscription,
  auditActions,
  DAY,
  db,
  expiredTrial,
  seedWorkspace,
  subscriptionRows,
  workspaceRow,
} from "./helpers";

const app = createApp();
let currentSubscriptionId = "";
const WEBHOOK_PATH = "/api/billing/impultienda/webhook";
const PERIOD = 31 * DAY;
const TOLERANCE = 5000;

type OrderOverrides = {
  orderId?: string;
  subscriptionId?: string | null;
  utmContent?: string | null;
  productId?: string;
  total?: number;
  currency?: string;
};

const payload = (
  event: string,
  {
    orderId = crypto.randomUUID(),
    subscriptionId = currentSubscriptionId,
    utmContent = null,
    productId = STARTER_PRODUCT_ID,
    total = STARTER_PRICE_MINOR / 100,
    currency = "USD",
  }: OrderOverrides = {},
  extra: Record<string, unknown> = {},
) => ({
  id: crypto.randomUUID(),
  event,
  created_at: new Date().toISOString(),
  data: {
    order_id: orderId,
    status: "approved",
    items: [
      { product_id: "bonus-1", name: "Bonus", type: "bonus" },
      { product_id: productId, name: "Starter", type: "main" },
    ],
    total,
    currency,
    subscription_id: subscriptionId,
    tracking: { utm_content: utmContent },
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
    WEBHOOK_PATH,
    {
      method: "POST",
      headers: { ...(await signImpultiendaWebhook({ body: raw })), ...headers },
      body: raw,
    },
    testEnv(env),
  );
}

const pendingImpultienda = async (
  overrides: Parameters<typeof addSubscription>[1] = {},
) => {
  const { workspace } = await seedWorkspace(expiredTrial());
  const row = await addSubscription(workspace.id, {
    status: "pending",
    provider: "impultienda",
    providerSubscriptionId: null,
    amountMinor: STARTER_PRICE_MINOR,
    currency: "USD",
    ...overrides,
  });
  return { workspace, row };
};

const isRecorded = async ({ event, data }: ReturnType<typeof payload>) =>
  (
    await db
      .select()
      .from(billingWebhookDeliveries)
      .where(eq(billingWebhookDeliveries.id, `${event}:${data.order_id}`))
  ).length === 1;

beforeEach(async () => {
  currentSubscriptionId = crypto.randomUUID();
  await mapStarterToImpultienda();
});

describe("POST /api/billing/impultienda/webhook", () => {
  it("activates a pending row found by utm_content and sets paidUntil", async () => {
    const { workspace, row } = await pendingImpultienda();
    const before = Date.now();
    const body = payload("order.approved", { utmContent: row.id });

    const response = await deliver(body);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const [updated] = await subscriptionRows(workspace.id);
    expect(updated).toMatchObject({
      status: "authorized",
      providerSubscriptionId: currentSubscriptionId,
    });
    expect(updated!.paidUntil).toBeGreaterThanOrEqual(before + PERIOD);
    expect(updated!.paidUntil).toBeLessThan(Date.now() + PERIOD + TOLERANCE);
    expect((await workspaceRow(workspace.id)).planId).toBe("starter");
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toMatchObject([
      { actorUserId: null, actorType: "system", origin: "system" },
    ]);
    expect(await isRecorded(body)).toBe(true);
  });

  it("falls back to the order id when the order has no subscription", async () => {
    const { workspace, row } = await pendingImpultienda();

    await deliver(
      payload("order.approved", {
        utmContent: row.id,
        subscriptionId: null,
        orderId: "ORD-77",
      }),
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized", providerSubscriptionId: "ORD-77" },
    ]);
  });

  it("extends from the previous paidUntil on a renewal by subscription id", async () => {
    const paidUntil = Date.now() + 10 * DAY;
    const { workspace } = await pendingImpultienda({
      status: "authorized",
      providerSubscriptionId: currentSubscriptionId,
      paidUntil,
    });

    await deliver(payload("order.approved"));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized", paidUntil: paidUntil + PERIOD },
    ]);
  });

  it("extends from now when the previous period already ended", async () => {
    const { workspace } = await pendingImpultienda({
      status: "authorized",
      providerSubscriptionId: currentSubscriptionId,
      paidUntil: Date.now() - 5 * DAY,
    });

    await deliver(payload("order.approved"));

    const [updated] = await subscriptionRows(workspace.id);
    expect(updated!.paidUntil).toBeGreaterThan(Date.now() + PERIOD - TOLERANCE);
  });

  it("ignores a resent event for the same order even with a new delivery id", async () => {
    const { workspace, row } = await pendingImpultienda();
    const body = payload("order.approved", { utmContent: row.id });

    await deliver(body);
    const [first] = await subscriptionRows(workspace.id);
    const response = await deliver({ ...body, id: crypto.randomUUID() });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(await subscriptionRows(workspace.id)).toEqual([first]);
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toHaveLength(1);
  });

  it("acknowledges a test delivery without changes", async () => {
    const { workspace, row } = await pendingImpultienda();

    const flagged = await deliver(
      payload("order.approved", { utmContent: row.id }, { test: true }),
    );
    const prefixed = await deliver(
      payload("order.approved", { utmContent: row.id, orderId: "TEST-123" }),
    );

    expect(flagged.status).toBe(200);
    expect(prefixed.status).toBe(200);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "pending", paidUntil: null },
    ]);
  });

  it("answers product_not_mapped for an unknown product", async () => {
    const { workspace, row } = await pendingImpultienda();

    const response = await deliver(
      payload("order.approved", { utmContent: row.id, productId: "other" }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      reason: "product_not_mapped",
    });
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "pending" },
    ]);
  });

  it("acknowledges an approval for an unknown subscription", async () => {
    const response = await deliver(
      payload("order.approved", { utmContent: crypto.randomUUID() }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it.each([
    ["currency", { currency: "ARS" }],
    ["amount", { total: STARTER_PRICE_MINOR / 100 - 0.01 }],
  ])("does nothing on a %s mismatch", async (_label, overrides) => {
    const { workspace, row } = await pendingImpultienda();

    const response = await deliver(
      payload("order.approved", { utmContent: row.id, ...overrides }),
    );

    expect(response.status).toBe(200);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "pending", paidUntil: null },
    ]);
  });

  it("accepts a higher total", async () => {
    const { workspace, row } = await pendingImpultienda();

    await deliver(
      payload("order.approved", { utmContent: row.id, total: 25.5 }),
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized" },
    ]);
  });

  it("does not reopen a cancelled row", async () => {
    const { workspace } = await pendingImpultienda({
      status: "cancelled",
      providerSubscriptionId: currentSubscriptionId,
    });

    await deliver(payload("order.approved"));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled", paidUntil: null },
    ]);
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toEqual([]);
  });

  it("does nothing when the order product is not the plan of the bound row", async () => {
    const { workspace } = await pendingImpultienda({
      status: "authorized",
      planId: "pro",
      providerSubscriptionId: currentSubscriptionId,
      paidUntil: null,
    });

    const response = await deliver(payload("order.approved"));

    expect(response.status).toBe(200);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized", planId: "pro", paidUntil: null },
    ]);
    expect(
      await auditActions(workspace.id, "billing.subscription.update"),
    ).toEqual([]);
  });

  it("cancels by utm_content when a refund carries no subscription id", async () => {
    const { workspace, row } = await pendingImpultienda({
      status: "authorized",
      providerSubscriptionId: null,
      paidUntil: Date.now() + 20 * DAY,
    });

    await deliver(
      payload("order.refunded", { subscriptionId: null, utmContent: row.id }),
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled" },
    ]);
  });

  it("ignores a refund whose utm_content points at a row bound to another subscription", async () => {
    const { workspace, row } = await pendingImpultienda({
      status: "authorized",
      providerSubscriptionId: crypto.randomUUID(),
      paidUntil: Date.now() + 20 * DAY,
    });

    await deliver(payload("order.refunded", { utmContent: row.id }));

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized" },
    ]);
  });

  it.each(["order.refunded", "order.chargeback"])(
    "cancels the row on %s",
    async (event) => {
      const { workspace } = await pendingImpultienda({
        status: "authorized",
        providerSubscriptionId: currentSubscriptionId,
        paidUntil: Date.now() + 20 * DAY,
      });
      const before = Date.now();

      const response = await deliver(payload(event));

      expect(response.status).toBe(200);
      const [updated] = await subscriptionRows(workspace.id);
      expect(updated).toMatchObject({ status: "cancelled" });
      expect(updated!.paidUntil! + RENEWAL_SLACK_MS).toBeLessThanOrEqual(
        Date.now(),
      );
      expect(updated!.paidUntil! + RENEWAL_SLACK_MS).toBeGreaterThanOrEqual(
        before,
      );
      expect(
        await auditActions(workspace.id, "billing.subscription.update"),
      ).toHaveLength(1);
    },
  );

  it.each([
    "order.created",
    "order.rejected",
    "order.abandoned",
    "order.email_bounced",
    "order.unknown",
  ])("acknowledges %s without changes", async (event) => {
    const { workspace } = await pendingImpultienda({
      status: "authorized",
      providerSubscriptionId: currentSubscriptionId,
    });

    const response = await deliver(payload(event));

    expect(response.status).toBe(200);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized" },
    ]);
  });

  it("answers 401 to a bad signature", async () => {
    const { workspace, row } = await pendingImpultienda();
    const raw = JSON.stringify(
      payload("order.approved", { utmContent: row.id }),
    );

    const response = await deliver(raw, {
      headers: await signImpultiendaWebhook({ body: raw, secret: "wrong" }),
    });

    expect(response.status).toBe(401);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "pending" },
    ]);
  });

  it("answers 401 to a stale timestamp", async () => {
    const raw = JSON.stringify(payload("order.approved"));
    const stale = String(Math.floor(Date.now() / 1000) - 600);

    const response = await deliver(raw, {
      headers: await signImpultiendaWebhook({ body: raw, timestamp: stale }),
    });

    expect(response.status).toBe(401);
  });

  it("answers 401 without signature headers", async () => {
    const response = await app.request(
      WEBHOOK_PATH,
      { method: "POST", body: JSON.stringify(payload("order.approved")) },
      testEnv(),
    );

    expect(response.status).toBe(401);
  });

  it.each([
    ["malformed JSON", "{not json"],
    ["a missing delivery id", JSON.stringify({ event: "order.approved" })],
    [
      "an approval without total",
      JSON.stringify({
        id: "d-1",
        event: "order.approved",
        data: { order_id: "ORD-1", items: [], currency: "USD" },
      }),
    ],
  ])("answers 400 to %s", async (_label, raw) => {
    const response = await deliver(raw);

    expect(response.status).toBe(400);
    expect((await readEnvelope(response)).code).toBe("VALIDATION");
  });

  it("answers 503 when the secret is missing", async () => {
    const response = await deliver(payload("order.approved"), {
      env: { IMPULTIENDA_WEBHOOK_SECRET: undefined },
    });

    expect(response.status).toBe(503);
    expect((await readEnvelope(response)).code).toBe("BILLING_UNAVAILABLE");
  });
});
