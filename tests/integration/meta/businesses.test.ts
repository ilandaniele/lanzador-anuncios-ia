import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../../../src/api/app";
import { metaConnections } from "../../../src/db/schema/meta";
import {
  metaBusinessAssetsSchema,
  metaBusinessesResponseSchema,
} from "../../../src/shared/schemas/meta-connections";
import permissionFixture from "../../fixtures/meta/error-permission.json";
import rateLimitFixture from "../../fixtures/meta/error-rate-limit.json";
import sessionFixture from "../../fixtures/meta/error-session.json";
import {
  api,
  createMetaAsset,
  createMetaConnection,
  createUser,
  createWorkspace,
  expectError,
} from "../../helpers/factory";
import { captureRequests } from "../../helpers/meta-graph";
import {
  GRAPH_VERSION,
  metaFails,
  metaReplies,
  metaServerError,
} from "../../helpers/msw/meta";
import { server } from "../../helpers/msw/server";
import { openLimiter } from "../pipeline/helpers";

const app = createApp();
const db = drizzle(env.DB);
const TOKEN = "EAABbusinessesRouteToken654";
const BUSINESS_ID = "5001";
const OTHER_BUSINESS_ID = "5002";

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
  RL_EXP: openLimiter,
};

type Caller = NonNullable<Parameters<typeof api>[2]>;

const call = (path: string, options: Caller = {}) =>
  api(app, path, { env: routeEnv, ...options });

const businessesPath = (workspaceId: string, connectionId: string) =>
  `/api/w/${workspaceId}/meta/connections/${connectionId}/businesses`;

const assetsPath = (
  workspaceId: string,
  connectionId: string,
  businessId: string,
) => `${businessesPath(workspaceId, connectionId)}/${businessId}/assets`;

const edge = (...data: { id: string; name: string }[]) => ({ data });

const object = (id: string, name: string) => ({ id, name });

const serveBusinesses = (...data: { id: string; name: string }[]) =>
  server.use(metaReplies("me/businesses", edge(...data)));

const serveEdges = (
  edges: Partial<
    Record<
      | "owned_ad_accounts"
      | "client_ad_accounts"
      | "owned_pages"
      | "client_pages",
      unknown
    >
  >,
) =>
  server.use(
    ...Object.entries({
      owned_ad_accounts: edge(),
      client_ad_accounts: edge(),
      owned_pages: edge(),
      client_pages: edge(),
      ...edges,
    }).map(([name, body]) =>
      metaReplies(`${BUSINESS_ID}/${name}`, body as Record<string, unknown>),
    ),
  );

async function setup(connectionOverrides = {}) {
  const { workspace, owner } = await createWorkspace();
  const connection = await createMetaConnection(keyEnv, workspace.id, TOKEN, {
    metaBusinessId: BUSINESS_ID,
    businessName: "Negocio Guardado",
    ...connectionOverrides,
  });
  return { wid: workspace.id, owner, connection };
}

const connectionStatus = async (id: string) =>
  (
    await db.select().from(metaConnections).where(eq(metaConnections.id, id))
  )[0]!.status;

const tooManyCalls = {
  env: { ...routeEnv, RL_EXP: { limit: async () => ({ success: false }) } },
};

afterEach(() => {
  server.events.removeAllListeners();
});

describe("GET /api/w/:wid/meta/connections/:id/businesses", () => {
  it("returns 401 without a session", async () => {
    const { wid, connection } = await setup();

    await expectError(
      await call(businessesPath(wid, connection.id)),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("returns 403 for an editor", async () => {
    const editor = await createUser();
    const { workspace } = await createWorkspace({
      members: [{ user: editor, role: "editor" }],
    });
    const connection = await createMetaConnection(keyEnv, workspace.id, TOKEN);

    await expectError(
      await call(businessesPath(workspace.id, connection.id), { as: editor }),
      403,
      "FORBIDDEN_ROLE",
    );
  });

  it("lists the businesses the token can manage", async () => {
    const { wid, owner, connection } = await setup();
    serveBusinesses(
      object(BUSINESS_ID, "Negocio Uno"),
      object(OTHER_BUSINESS_ID, "Negocio Dos"),
    );
    const requests = captureRequests();

    const response = await call(businessesPath(wid, connection.id), {
      as: owner,
    });

    expect(response.status).toBe(200);
    const text = await response.text();
    expect(metaBusinessesResponseSchema.parse(JSON.parse(text))).toEqual({
      data: [
        { metaId: BUSINESS_ID, name: "Negocio Uno" },
        { metaId: OTHER_BUSINESS_ID, name: "Negocio Dos" },
      ],
    });
    expect(text).not.toContain(TOKEN);
    expect(requests).toHaveLength(1);
    expect(requests[0]!.headers.get("Authorization")).toBe(`Bearer ${TOKEN}`);
    expect(new URL(requests[0]!.url).searchParams.get("fields")).toBe(
      "id,name",
    );
  });

  it("falls back to the stored business when Meta lists none", async () => {
    const { wid, owner, connection } = await setup();
    serveBusinesses();

    const response = await call(businessesPath(wid, connection.id), {
      as: owner,
    });

    expect(await response.json()).toEqual({
      data: [{ metaId: BUSINESS_ID, name: "Negocio Guardado" }],
    });
  });

  it("uses the business id as name when the stored name is null", async () => {
    const { wid, owner, connection } = await setup({ businessName: null });
    serveBusinesses();

    const response = await call(businessesPath(wid, connection.id), {
      as: owner,
    });

    expect(await response.json()).toEqual({
      data: [{ metaId: BUSINESS_ID, name: BUSINESS_ID }],
    });
  });

  it("answers 404 for an unknown connection", async () => {
    const { wid, owner } = await setup();

    await expectError(
      await call(businessesPath(wid, "missing"), { as: owner }),
      404,
      "NOT_FOUND",
    );
  });

  it("answers 404 for a connection of another workspace", async () => {
    const mine = await setup();
    const other = await setup();
    const requests = captureRequests();

    await expectError(
      await call(businessesPath(mine.wid, other.connection.id), {
        as: mine.owner,
      }),
      404,
      "NOT_FOUND",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 409 without calling Meta when the connection needs reconnecting", async () => {
    const { wid, owner, connection } = await setup({
      status: "reconnect_required",
    });
    const requests = captureRequests();

    await expectError(
      await call(businessesPath(wid, connection.id), { as: owner }),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 409 and flags the connection when Meta invalidates the session", async () => {
    const { wid, owner, connection } = await setup();
    server.use(metaFails("me/businesses", sessionFixture));

    await expectError(
      await call(businessesPath(wid, connection.id), { as: owner }),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(await connectionStatus(connection.id)).toBe("reconnect_required");
  });

  it("answers 502 META_ERROR on Meta failures", async () => {
    const { wid, owner, connection } = await setup();
    server.use(metaServerError("me/businesses"));

    await expectError(
      await call(businessesPath(wid, connection.id), { as: owner }),
      502,
      "META_ERROR",
    );
  });

  it("answers 429 when the expensive rate limit is hit", async () => {
    const { wid, owner, connection } = await setup();

    await expectError(
      await call(businessesPath(wid, connection.id), {
        as: owner,
        ...tooManyCalls,
      }),
      429,
      "RATE_LIMITED",
    );
  });
});

describe("GET /api/w/:wid/meta/connections/:id/businesses/:businessId/assets", () => {
  const readAssets = (
    wid: string,
    connectionId: string,
    as: Caller["as"],
    businessId = OTHER_BUSINESS_ID,
  ) => call(assetsPath(wid, connectionId, businessId), { as });

  const serveOtherBusinessEdges = (edges: Parameters<typeof serveEdges>[0]) => {
    serveBusinesses(object(OTHER_BUSINESS_ID, "Negocio Dos"));
    server.use(
      ...Object.entries({
        owned_ad_accounts: edge(),
        client_ad_accounts: edge(),
        owned_pages: edge(),
        client_pages: edge(),
        ...edges,
      }).map(([name, body]) =>
        metaReplies(
          `${OTHER_BUSINESS_ID}/${name}`,
          body as Record<string, unknown>,
        ),
      ),
    );
  };

  it("returns 401 without a session", async () => {
    const { wid, connection } = await setup();

    await expectError(
      await call(assetsPath(wid, connection.id, BUSINESS_ID)),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("returns 403 for an editor", async () => {
    const editor = await createUser();
    const { workspace } = await createWorkspace({
      members: [{ user: editor, role: "editor" }],
    });
    const connection = await createMetaConnection(keyEnv, workspace.id, TOKEN);

    await expectError(
      await call(assetsPath(workspace.id, connection.id, BUSINESS_ID), {
        as: editor,
      }),
      403,
      "FORBIDDEN_ROLE",
    );
  });

  it("merges the four edges, de-duplicates and links discovered assets", async () => {
    const { wid, owner, connection } = await setup({ metaBusinessId: "5000" });
    const discoveredAccount = await createMetaAsset(wid, connection.id, {
      kind: "ad_account",
      metaId: "act_1",
    });
    const discoveredPage = await createMetaAsset(wid, connection.id, {
      kind: "page",
      metaId: "9001",
    });
    await createMetaAsset(wid, connection.id, {
      kind: "page",
      metaId: "act_1",
    });
    const sibling = await createMetaConnection(keyEnv, wid, TOKEN);
    await createMetaAsset(wid, sibling.id, {
      kind: "ad_account",
      metaId: "act_2",
    });
    serveBusinesses(object(BUSINESS_ID, "Negocio Uno"));
    serveEdges({
      owned_ad_accounts: edge(object("act_1", "Cuenta Uno")),
      client_ad_accounts: edge(
        object("act_1", "Cuenta Uno"),
        object("act_2", "Cuenta Dos"),
      ),
      owned_pages: edge(object("9001", "Pagina Tienda")),
      client_pages: edge(object("9002", "Pagina Cliente")),
    });
    const requests = captureRequests();

    const response = await readAssets(wid, connection.id, owner, BUSINESS_ID);

    expect(response.status).toBe(200);
    const text = await response.text();
    expect(metaBusinessAssetsSchema.parse(JSON.parse(text))).toEqual({
      business: { metaId: BUSINESS_ID, name: "Negocio Uno" },
      assets: [
        {
          kind: "ad_account",
          metaId: "act_1",
          name: "Cuenta Uno",
          assetId: discoveredAccount.id,
        },
        {
          kind: "ad_account",
          metaId: "act_2",
          name: "Cuenta Dos",
          assetId: null,
        },
        {
          kind: "page",
          metaId: "9001",
          name: "Pagina Tienda",
          assetId: discoveredPage.id,
        },
        {
          kind: "page",
          metaId: "9002",
          name: "Pagina Cliente",
          assetId: null,
        },
      ],
    });
    expect(text).not.toContain(TOKEN);
    expect(
      requests.map(({ url }) =>
        new URL(url).pathname.split("/").slice(2).join("/"),
      ),
    ).toEqual(
      expect.arrayContaining([
        "me/businesses",
        `${BUSINESS_ID}/owned_ad_accounts`,
        `${BUSINESS_ID}/client_ad_accounts`,
        `${BUSINESS_ID}/owned_pages`,
        `${BUSINESS_ID}/client_pages`,
      ]),
    );
    expect(requests).toHaveLength(5);
  });

  it("does not link assets of another connection or workspace", async () => {
    const { wid, owner, connection } = await setup();
    const foreign = await setup();
    await createMetaAsset(foreign.wid, foreign.connection.id, {
      kind: "page",
      metaId: "9001",
    });
    serveBusinesses(object(BUSINESS_ID, "Negocio Uno"));
    serveEdges({ owned_pages: edge(object("9001", "Pagina Tienda")) });

    const response = await readAssets(wid, connection.id, owner, BUSINESS_ID);

    const body = metaBusinessAssetsSchema.parse(await response.json());
    expect(body.assets).toEqual([
      { kind: "page", metaId: "9001", name: "Pagina Tienda", assetId: null },
    ]);
  });

  it("skips the business list call for the stored business", async () => {
    const { wid, owner, connection } = await setup();
    serveEdges({ owned_pages: edge(object("9001", "Pagina Tienda")) });
    const requests = captureRequests();

    const response = await readAssets(wid, connection.id, owner, BUSINESS_ID);

    expect(response.status).toBe(200);
    expect(
      metaBusinessAssetsSchema.parse(await response.json()).business,
    ).toEqual({ metaId: BUSINESS_ID, name: "Negocio Guardado" });
    expect(requests).toHaveLength(4);
  });

  it("accepts a listed business that is not the stored one", async () => {
    const { wid, owner, connection } = await setup();
    serveOtherBusinessEdges({ owned_pages: edge(object("9001", "Pagina")) });

    const response = await readAssets(wid, connection.id, owner);

    expect(response.status).toBe(200);
    expect(metaBusinessAssetsSchema.parse(await response.json())).toMatchObject(
      {
        business: { metaId: OTHER_BUSINESS_ID, name: "Negocio Dos" },
      },
    );
  });

  it("accepts the fallback business when Meta lists none", async () => {
    const { wid, owner, connection } = await setup({
      metaBusinessId: OTHER_BUSINESS_ID,
    });
    serveBusinesses();
    serveOtherBusinessEdges({});

    const response = await readAssets(wid, connection.id, owner);

    expect(response.status).toBe(200);
  });

  it("answers 404 without reading edges for a business Meta does not list", async () => {
    const { wid, owner, connection } = await setup();
    serveBusinesses(object(OTHER_BUSINESS_ID, "Negocio Dos"));
    const requests = captureRequests();

    await expectError(
      await readAssets(wid, connection.id, owner, "7777"),
      404,
      "NOT_FOUND",
    );

    expect(requests).toHaveLength(1);
  });

  it.each(["abc", "12a", "1%2F2", "-5"])(
    "answers 404 without calling Meta for business id %s",
    async (businessId) => {
      const { wid, owner, connection } = await setup();
      const requests = captureRequests();

      await expectError(
        await readAssets(wid, connection.id, owner, businessId),
        404,
        "NOT_FOUND",
      );

      expect(requests).toHaveLength(0);
    },
  );

  it("answers 404 for an unknown connection", async () => {
    const { wid, owner } = await setup();

    await expectError(
      await readAssets(wid, "missing", owner, BUSINESS_ID),
      404,
      "NOT_FOUND",
    );
  });

  it("answers 404 for a connection of another workspace", async () => {
    const mine = await setup();
    const other = await setup();
    const requests = captureRequests();

    await expectError(
      await readAssets(mine.wid, other.connection.id, mine.owner, BUSINESS_ID),
      404,
      "NOT_FOUND",
    );

    expect(requests).toHaveLength(0);
  });

  it("keeps the other edges when one fails for lack of permission", async () => {
    const { wid, owner, connection } = await setup();
    server.use(metaFails(`${BUSINESS_ID}/client_pages`, permissionFixture));
    serveEdges({
      owned_ad_accounts: edge(object("act_1", "Cuenta Uno")),
    });
    server.use(metaFails(`${BUSINESS_ID}/client_pages`, permissionFixture));

    const response = await readAssets(wid, connection.id, owner, BUSINESS_ID);

    expect(response.status).toBe(200);
    expect(
      metaBusinessAssetsSchema.parse(await response.json()).assets,
    ).toEqual([
      {
        kind: "ad_account",
        metaId: "act_1",
        name: "Cuenta Uno",
        assetId: null,
      },
    ]);
  });

  it("answers 502 when every edge fails for lack of permission", async () => {
    const { wid, owner, connection } = await setup();
    server.use(
      ...[
        "owned_ad_accounts",
        "client_ad_accounts",
        "owned_pages",
        "client_pages",
      ].map((name) => metaFails(`${BUSINESS_ID}/${name}`, permissionFixture)),
    );

    await expectError(
      await readAssets(wid, connection.id, owner, BUSINESS_ID),
      502,
      "META_ERROR",
    );
  });

  it("answers 409 and flags the connection when an edge reports a session error", async () => {
    const { wid, owner, connection } = await setup();
    serveEdges({ owned_ad_accounts: edge(object("act_1", "Cuenta Uno")) });
    server.use(metaFails(`${BUSINESS_ID}/owned_pages`, sessionFixture));

    await expectError(
      await readAssets(wid, connection.id, owner, BUSINESS_ID),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(await connectionStatus(connection.id)).toBe("reconnect_required");
  });

  it("answers 502 when an edge is rate limited even if the others succeed", async () => {
    const { wid, owner, connection } = await setup();
    serveEdges({ owned_ad_accounts: edge(object("act_1", "Cuenta Uno")) });
    server.use(metaFails(`${BUSINESS_ID}/client_pages`, rateLimitFixture));

    await expectError(
      await readAssets(wid, connection.id, owner, BUSINESS_ID),
      502,
      "META_ERROR",
    );
  });

  it("answers 409 without calling Meta when the connection needs reconnecting", async () => {
    const { wid, owner, connection } = await setup({
      status: "reconnect_required",
    });
    const requests = captureRequests();

    await expectError(
      await readAssets(wid, connection.id, owner, BUSINESS_ID),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 429 when the expensive rate limit is hit", async () => {
    const { wid, owner, connection } = await setup();

    await expectError(
      await call(assetsPath(wid, connection.id, BUSINESS_ID), {
        as: owner,
        ...tooManyCalls,
      }),
      429,
      "RATE_LIMITED",
    );
  });
});
