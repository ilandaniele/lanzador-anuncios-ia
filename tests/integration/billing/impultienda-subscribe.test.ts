import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createApp } from "../../../src/api/app";
import { cancelOpenSubscriptions } from "../../../src/api/services/billing/cancel-open";
import { plans } from "../../../src/db/schema/auth";
import { createUser, expectError } from "../../helpers/factory";
import {
  IMPULTIENDA_CHECKOUT_URL,
  mapStarterToImpultienda,
  STARTER_PRICE_MINOR,
} from "../../helpers/impultienda";
import {
  addSubscription,
  auditActions,
  callApi,
  db,
  DAY,
  expiredTrial,
  seedWorkspace,
  subscriptionRows,
} from "./helpers";

const app = createApp();
const IMPULTIENDA_ENV = { BILLING_PROVIDER: "impultienda" };

type Caller = NonNullable<Parameters<typeof callApi>[2]>;

const post = (
  action: "subscribe" | "cancel",
  workspaceId: string,
  as: Caller["as"],
  body?: unknown,
  env: Caller["env"] = IMPULTIENDA_ENV,
) =>
  callApi(app, `/api/w/${workspaceId}/billing/${action}`, {
    as,
    method: "POST",
    body,
    env,
  });

const subscribe = (
  workspaceId: string,
  as: Caller["as"],
  env?: Caller["env"],
) => post("subscribe", workspaceId, as, { planId: "starter" }, env);

const cancel = (workspaceId: string, as: Caller["as"], env?: Caller["env"]) =>
  post("cancel", workspaceId, as, undefined, env);

beforeEach(async () => {
  await mapStarterToImpultienda();
});

describe("POST /api/w/:wid/billing/subscribe with Impultienda", () => {
  it("stores a pending row and answers the checkout url tagged with its id", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());

    const response = await subscribe(workspace.id, owner);

    expect(response.status).toBe(201);
    const [row] = await subscriptionRows(workspace.id);
    expect(row).toMatchObject({
      status: "pending",
      provider: "impultienda",
      providerSubscriptionId: null,
      amountMinor: STARTER_PRICE_MINOR,
      currency: "USD",
    });
    const { initPoint } = (await response.json()) as { initPoint: string };
    const url = new URL(initPoint);
    expect(`${url.origin}${url.pathname}`).toBe(
      IMPULTIENDA_CHECKOUT_URL.split("?")[0],
    );
    expect(url.searchParams.get("ref")).toBe("abc");
    expect(url.searchParams.get("utm_content")).toBe(row!.id);
    expect(
      await auditActions(workspace.id, "billing.subscription.create"),
    ).toMatchObject([
      { actorUserId: owner.id, origin: "manual", objectType: "subscription" },
    ]);
  });

  it("replaces a stale pending row", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    const stale = await addSubscription(workspace.id, {
      status: "pending",
      provider: "impultienda",
      providerSubscriptionId: null,
    });

    const response = await subscribe(workspace.id, owner);

    expect(response.status).toBe(201);
    const rows = await subscriptionRows(workspace.id);
    expect(rows.find((row) => row.id === stale.id)?.status).toBe("cancelled");
    expect(rows.filter((row) => row.status === "pending")).toHaveLength(1);
  });

  it("answers 409 when a subscription is already authorized", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
    });

    await expectError(
      await subscribe(workspace.id, owner),
      409,
      "SUBSCRIPTION_ACTIVE",
    );
  });

  it.each([
    ["product id", { impultiendaProductId: null }],
    ["checkout url", { impultiendaCheckoutUrl: null }],
    ["valid checkout url", { impultiendaCheckoutUrl: "not a url" }],
  ])("answers 503 and stores nothing without a %s", async (_label, change) => {
    await db.update(plans).set(change).where(eq(plans.id, "starter"));
    const { workspace, owner } = await seedWorkspace(expiredTrial());

    await expectError(
      await subscribe(workspace.id, owner),
      503,
      "BILLING_UNAVAILABLE",
    );
    expect(await subscriptionRows(workspace.id)).toEqual([]);
  });

  it("answers 503 when the webhook secret is missing", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());

    await expectError(
      await subscribe(workspace.id, owner, {
        ...IMPULTIENDA_ENV,
        IMPULTIENDA_WEBHOOK_SECRET: undefined,
      }),
      503,
      "BILLING_UNAVAILABLE",
    );
  });

  it("does not need Mercado Pago credentials", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());

    const response = await subscribe(workspace.id, owner, {
      ...IMPULTIENDA_ENV,
      MP_ACCESS_TOKEN: undefined,
      MP_WEBHOOK_SECRET: undefined,
    });

    expect(response.status).toBe(201);
  });
});

describe("lapsed Impultienda subscriptions", () => {
  const lapsedBy = (days: number) => Date.now() - days * DAY;

  it("subscribe cancels a lapsed authorized row and proceeds", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    const lapsed = await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
      paidUntil: lapsedBy(3),
    });

    const response = await subscribe(workspace.id, owner);

    expect(response.status).toBe(201);
    const rows = await subscriptionRows(workspace.id);
    expect(rows.find((row) => row.id === lapsed.id)?.status).toBe("cancelled");
    expect(rows.filter((row) => row.status === "pending")).toHaveLength(1);
    expect(
      await auditActions(workspace.id, "billing.subscription.expire"),
    ).toHaveLength(1);
  });

  it("subscribe still refuses a row inside the renewal slack", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
      paidUntil: lapsedBy(1),
    });

    await expectError(
      await subscribe(workspace.id, owner),
      409,
      "SUBSCRIPTION_ACTIVE",
    );
    expect(
      await auditActions(workspace.id, "billing.subscription.expire"),
    ).toEqual([]);
  });

  it("cancel marks a lapsed authorized row cancelled and answers 204", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
      paidUntil: lapsedBy(3),
    });

    const response = await cancel(workspace.id, owner);

    expect(response.status).toBe(204);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled" },
    ]);
  });

  it("cancel keeps answering CANCEL_AT_PROVIDER inside the renewal slack", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
      paidUntil: lapsedBy(1),
    });

    await expectError(
      await cancel(workspace.id, owner),
      409,
      "CANCEL_AT_PROVIDER",
    );
  });

  it("local cancellation never touches an authorized Impultienda row", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    const authorized = await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
      paidUntil: Date.now() + DAY,
    });

    await cancelOpenSubscriptions(
      env,
      { workspaceId: workspace.id, userId: owner.id, role: "owner" },
      "request-1",
      [
        {
          id: authorized.id,
          provider: "impultienda",
          providerSubscriptionId: authorized.providerSubscriptionId!,
          planId: "starter",
        },
      ],
    );

    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized" },
    ]);
  });
});

describe("POST /api/w/:wid/billing/cancel with Impultienda rows", () => {
  it("answers 409 CANCEL_AT_PROVIDER for an authorized row and keeps it", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "authorized",
      provider: "impultienda",
    });

    await expectError(
      await cancel(workspace.id, owner),
      409,
      "CANCEL_AT_PROVIDER",
    );
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "authorized" },
    ]);
  });

  it("cancels a pending row locally", async () => {
    const { workspace, owner } = await seedWorkspace(expiredTrial());
    await addSubscription(workspace.id, {
      status: "pending",
      provider: "impultienda",
      providerSubscriptionId: null,
    });

    const response = await cancel(workspace.id, owner);

    expect(response.status).toBe(204);
    expect(await subscriptionRows(workspace.id)).toMatchObject([
      { status: "cancelled" },
    ]);
    expect(
      await auditActions(workspace.id, "billing.subscription.cancel"),
    ).toHaveLength(1);
  });

  it("answers 403 to a non-owner", async () => {
    const admin = await createUser();
    const { workspace } = await seedWorkspace(
      {},
      { members: [{ user: admin, role: "admin" }] },
    );
    await addSubscription(workspace.id, {
      status: "pending",
      provider: "impultienda",
    });

    await expectError(await cancel(workspace.id, admin), 403, "FORBIDDEN_ROLE");
  });
});
