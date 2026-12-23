import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/api/app";
import { accountingSettings } from "../../src/db/schema/accounting";
import { auditLog } from "../../src/db/schema/ops";
import {
  accountingResponseSchema,
  accountingSettingsResponseSchema,
  FIXED_COSTS_MAX,
} from "../../src/shared/schemas/accounting";
import campaignFixture from "../fixtures/insights/campaign.json";
import permissionFixture from "../fixtures/meta/error-permission.json";
import {
  api,
  createLaunch,
  createMetaAsset,
  createMetaConnection,
  createProduct,
  createWorkspace,
  expectError,
} from "../helpers/factory";
import {
  GRAPH_VERSION,
  graphUrl,
  metaFails,
  metaReplies,
} from "../helpers/msw/meta";
import { server } from "../helpers/msw/server";
import { seedTenantPair } from "../helpers/tenant-pair";
import { openLimiter } from "./pipeline/helpers";

const app = createApp();
const db = drizzle(env.DB);
const TOKEN = "EAABaccountingRouteToken654";
const WINNER = "120000000000101";

const keyEnv = {
  TOKEN_ENC_KEY_CURRENT: 1,
  TOKEN_ENC_KEY_V1: btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))),
  ),
};

const routeEnv = {
  ...keyEnv,
  GRAPH_API_VERSION: GRAPH_VERSION,
  META_APP_SECRET: "test-app-secret",
  RL_IP: openLimiter,
  RL_USER: openLimiter,
};

type Caller = NonNullable<Parameters<typeof api>[2]>;

const call = (path: string, options: Caller = {}) =>
  api(app, path, { ...options, env: { ...routeEnv, ...options.env } });

const accountingPath = (wid: string, suffix = "", query = "") =>
  `/api/w/${wid}/accounting${suffix}${query ? `?${query}` : ""}`;

const settingsBody = {
  commissionBps: 1000,
  fixedCosts: [{ label: "Hosting", amountMinor: 3000, currency: "USD" }],
};

const putSettings = (wid: string, body: unknown, as?: Caller["as"]) =>
  call(accountingPath(wid, "/settings"), { as, method: "PUT", body });

const auditRowsOf = (workspaceId: string) =>
  db.select().from(auditLog).where(eq(auditLog.workspaceId, workspaceId));

const settingsRowOf = async (workspaceId: string) => {
  const [row] = await db
    .select()
    .from(accountingSettings)
    .where(eq(accountingSettings.workspaceId, workspaceId));
  return row;
};

async function setupWithMeta() {
  const { workspace, owner } = await createWorkspace();
  const connection = await createMetaConnection(keyEnv, workspace.id, TOKEN);
  const asset = await createMetaAsset(workspace.id, connection.id);
  server.use(
    metaReplies(`${asset.metaId}/campaigns`, {
      data: [
        {
          id: WINNER,
          name: "CBO Ganadora",
          effective_status: "ACTIVE",
          daily_budget: "5000",
        },
      ],
    }),
    http.get(graphUrl(`${asset.metaId}/insights`), () =>
      HttpResponse.json(campaignFixture),
    ),
  );
  return { wid: workspace.id, owner, connection };
}

afterEach(() => {
  server.events.removeAllListeners();
});

describe("GET /api/w/:wid/accounting/settings", () => {
  it("returns 401 without a session", async () => {
    const { workspace } = await createWorkspace();

    await expectError(
      await call(accountingPath(workspace.id, "/settings")),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("returns the defaults when no row exists", async () => {
    const { workspace, owner } = await createWorkspace();

    const response = await call(accountingPath(workspace.id, "/settings"), {
      as: owner,
    });

    expect(response.status).toBe(200);
    expect(
      accountingSettingsResponseSchema.parse(await response.json()),
    ).toEqual({ commissionBps: 0, fixedCosts: [], updatedAt: null });
  });

  it("lets a viewer read the saved settings", async () => {
    const { A } = await seedTenantPair();
    await putSettings(A.workspace.id, settingsBody, A.users.admin);

    const response = await call(accountingPath(A.workspace.id, "/settings"), {
      as: A.users.viewer,
    });

    expect(response.status).toBe(200);
    expect(
      accountingSettingsResponseSchema.parse(await response.json()),
    ).toMatchObject(settingsBody);
  });
});

describe("PUT /api/w/:wid/accounting/settings", () => {
  it("returns 401 without a session", async () => {
    const { workspace } = await createWorkspace();

    await expectError(
      await putSettings(workspace.id, settingsBody),
      401,
      "UNAUTHENTICATED",
    );
  });

  it.each(["viewer", "editor"] as const)(
    "returns 403 for a %s",
    async (role) => {
      const { A } = await seedTenantPair();

      await expectError(
        await putSettings(A.workspace.id, settingsBody, A.users[role]),
        403,
        "FORBIDDEN_ROLE",
      );
      expect(await settingsRowOf(A.workspace.id)).toBeUndefined();
    },
  );

  it("saves the settings for an admin and writes one audit row", async () => {
    const { A } = await seedTenantPair();

    const response = await putSettings(
      A.workspace.id,
      settingsBody,
      A.users.admin,
    );

    expect(response.status).toBe(200);
    const saved = accountingSettingsResponseSchema.parse(await response.json());
    expect(saved).toMatchObject(settingsBody);
    expect(saved.updatedAt).not.toBeNull();
    expect(await settingsRowOf(A.workspace.id)).toMatchObject({
      commissionBps: 1000,
      updatedBy: A.users.admin.id,
    });
    const audit = (await auditRowsOf(A.workspace.id)).filter(
      ({ action }) => action === "accounting.settings.update",
    );
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({
      actorUserId: A.users.admin.id,
      origin: "manual",
    });
  });

  it("replaces the previous settings on a second save", async () => {
    const { A } = await seedTenantPair();
    await putSettings(A.workspace.id, settingsBody, A.users.admin);

    await putSettings(
      A.workspace.id,
      { commissionBps: 250, fixedCosts: [] },
      A.users.owner,
    );

    const response = await call(accountingPath(A.workspace.id, "/settings"), {
      as: A.users.viewer,
    });
    expect(await response.json()).toMatchObject({
      commissionBps: 250,
      fixedCosts: [],
    });
  });

  it.each([
    ["commission above 100%", { ...settingsBody, commissionBps: 10_001 }],
    ["negative commission", { ...settingsBody, commissionBps: -1 }],
    [
      "too many fixed costs",
      {
        ...settingsBody,
        fixedCosts: Array.from({ length: FIXED_COSTS_MAX + 1 }, () => ({
          label: "Costo",
          amountMinor: 1,
          currency: "USD",
        })),
      },
    ],
    [
      "empty label",
      {
        ...settingsBody,
        fixedCosts: [{ label: "  ", amountMinor: 1, currency: "USD" }],
      },
    ],
    [
      "negative amount",
      {
        ...settingsBody,
        fixedCosts: [{ label: "Costo", amountMinor: -1, currency: "USD" }],
      },
    ],
  ])("returns 400 for %s and writes nothing", async (_name, body) => {
    const { A } = await seedTenantPair();

    await expectError(
      await putSettings(A.workspace.id, body, A.users.admin),
      400,
      "VALIDATION",
    );
    expect(await settingsRowOf(A.workspace.id)).toBeUndefined();
  });

  it("never touches the settings of another workspace", async () => {
    const { A, B } = await seedTenantPair();
    await putSettings(B.workspace.id, settingsBody, B.users.admin);

    await putSettings(
      A.workspace.id,
      { commissionBps: 5, fixedCosts: [] },
      A.users.admin,
    );

    const row = await settingsRowOf(B.workspace.id);
    expect(row).toMatchObject({ commissionBps: 1000 });
    expect(JSON.parse(row!.fixedCosts)).toEqual(settingsBody.fixedCosts);
  });

  it("returns 404 for an admin of another workspace", async () => {
    const { A, B } = await seedTenantPair();

    await expectError(
      await putSettings(B.workspace.id, settingsBody, A.users.admin),
      404,
      "NOT_FOUND",
    );
    expect(await settingsRowOf(B.workspace.id)).toBeUndefined();
  });
});

describe("GET /api/w/:wid/accounting", () => {
  it("returns 401 without a session", async () => {
    const { workspace } = await createWorkspace();

    await expectError(
      await call(accountingPath(workspace.id)),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("returns no lines for a workspace without Meta data", async () => {
    const { workspace, owner } = await createWorkspace();

    const response = await call(accountingPath(workspace.id), { as: owner });

    expect(response.status).toBe(200);
    expect(accountingResponseSchema.parse(await response.json())).toMatchObject(
      { lines: [], days: 7, stale: false },
    );
  });

  it("returns a line per fixed-cost currency even without Meta data", async () => {
    const { A } = await seedTenantPair();
    await putSettings(
      A.workspace.id,
      {
        commissionBps: 0,
        fixedCosts: [{ label: "Contador", amountMinor: 3000, currency: "ARS" }],
      },
      A.users.admin,
    );

    const response = await call(accountingPath(A.workspace.id), {
      as: A.users.viewer,
    });

    const body = accountingResponseSchema.parse(await response.json());
    expect(body.lines).toEqual([
      expect.objectContaining({
        currency: "ARS",
        fixedCostsMinor: 700,
        profitMinor: -700,
        margin: null,
      }),
    ]);
  });

  it("builds the P&L from Meta revenue, product cost, commission and prorated fixed costs", async () => {
    const { wid, owner } = await setupWithMeta();
    const product = await createProduct(wid, {
      costMinor: 1000,
      currency: "USD",
    });
    await createLaunch(wid, { metaCampaignId: WINNER, productId: product.id });
    await putSettings(wid, settingsBody, owner);

    const response = await call(accountingPath(wid, "", "range=last_7d"), {
      as: owner,
    });

    expect(response.status).toBe(200);
    const body = accountingResponseSchema.parse(await response.json());
    expect(body.days).toBe(7);
    expect(body.lines).toEqual([
      {
        currency: "USD",
        revenueMinor: 50_200,
        spendMinor: 16_557,
        productCostMinor: 5000,
        commissionMinor: 5020,
        fixedCostsMinor: 700,
        profitMinor: 22_923,
        margin: 22_923 / 50_200,
        purchases: 5,
        purchasesWithoutCost: 0,
        ticketMinor: 10_040,
        roas: 3.03,
      },
    ]);
  });

  it("counts purchases of a product in another currency as without cost", async () => {
    const { wid, owner } = await setupWithMeta();
    const product = await createProduct(wid, {
      costMinor: 1000,
      currency: "ARS",
    });
    await createLaunch(wid, { metaCampaignId: WINNER, productId: product.id });

    const response = await call(accountingPath(wid), { as: owner });

    const [line] = accountingResponseSchema.parse(await response.json()).lines;
    expect(line).toMatchObject({
      productCostMinor: 0,
      purchasesWithoutCost: 5,
    });
  });

  it("answers 422 RANGE_INVALID for a future range", async () => {
    const { workspace, owner } = await createWorkspace();

    await expectError(
      await call(
        accountingPath(
          workspace.id,
          "",
          "range=custom&from=2999-01-01&to=2999-01-02",
        ),
        { as: owner },
      ),
      422,
      "RANGE_INVALID",
    );
  });

  it("answers 400 for a custom range without dates", async () => {
    const { workspace, owner } = await createWorkspace();

    await expectError(
      await call(accountingPath(workspace.id, "", "range=custom"), {
        as: owner,
      }),
      400,
      "VALIDATION",
    );
  });

  it("returns 404 for a member of another workspace", async () => {
    const { A, B } = await seedTenantPair();

    await expectError(
      await call(accountingPath(B.workspace.id), { as: A.users.owner }),
      404,
      "NOT_FOUND",
    );
  });
});

describe("GET /api/w/:wid/accounting failed accounts", () => {
  it("reports none when Meta answers", async () => {
    const { wid, owner } = await setupWithMeta();

    const response = await call(accountingPath(wid), { as: owner });

    const body = accountingResponseSchema.parse(await response.json());
    expect(body.failedAccounts).toEqual([]);
  });

  it("names the account missing from the balance", async () => {
    const { wid, owner, connection } = await setupWithMeta();
    const blocked = await createMetaAsset(wid, connection.id, {
      name: "Cuenta bloqueada",
    });
    server.use(metaFails(`${blocked.metaId}/insights`, permissionFixture, 403));

    const response = await call(accountingPath(wid), { as: owner });

    const body = accountingResponseSchema.parse(await response.json());
    expect(body.lines).not.toHaveLength(0);
    expect(body.failedAccounts).toEqual([
      {
        adAccountId: blocked.id,
        name: "Cuenta bloqueada",
        needsReconnect: false,
      },
    ]);
  });
});
