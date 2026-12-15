import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../../src/api/app";
import { metaConnections } from "../../../src/db/schema/meta";
import { pageContentSchema } from "../../../src/shared/schemas/meta-connections";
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
import { GRAPH_VERSION, metaFails, metaReplies } from "../../helpers/msw/meta";
import { server } from "../../helpers/msw/server";
import { openLimiter } from "../pipeline/helpers";

const app = createApp();
const db = drizzle(env.DB);
const TOKEN = "EAABpageContentConnectionToken1";
const PAGE_TOKEN = "EAABpageContentPageTokenSecret2";
const PAGE_ID = "9001";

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

const contentPath = (workspaceId: string, assetId: string) =>
  `/api/w/${workspaceId}/meta/pages/${assetId}/content`;

const profile = (overrides: Record<string, unknown> = {}) => ({
  id: PAGE_ID,
  name: "Pagina Tienda",
  picture: { data: { url: "https://scontent.xx.fbcdn.net/page.jpg" } },
  followers_count: 1200,
  access_token: PAGE_TOKEN,
  ...overrides,
});

const posts = (data: unknown[] = []) => ({ data });

const post = (overrides: Record<string, unknown> = {}) => ({
  id: `${PAGE_ID}_1`,
  message: "Hola mundo",
  created_time: "2026-01-21T10:00:00+0000",
  permalink_url: "https://www.facebook.com/9001/posts/1",
  full_picture: "https://scontent.xx.fbcdn.net/post.jpg",
  ...overrides,
});

const servePage = (
  profileBody: unknown = profile(),
  postsBody: unknown = posts([post()]),
) =>
  server.use(
    metaReplies(PAGE_ID, profileBody as Record<string, unknown>),
    metaReplies(`${PAGE_ID}/posts`, postsBody as Record<string, unknown>),
  );

async function setup(connectionOverrides = {}) {
  const { workspace, owner } = await createWorkspace();
  const connection = await createMetaConnection(
    keyEnv,
    workspace.id,
    TOKEN,
    connectionOverrides,
  );
  const page = await createMetaAsset(workspace.id, connection.id, {
    kind: "page",
    metaId: PAGE_ID,
    name: "Pagina Tienda",
  });
  return { wid: workspace.id, owner, connection, page };
}

const connectionStatus = async (id: string) =>
  (
    await db.select().from(metaConnections).where(eq(metaConnections.id, id))
  )[0]!.status;

afterEach(() => {
  server.events.removeAllListeners();
  vi.restoreAllMocks();
});

describe("GET /api/w/:wid/meta/pages/:assetId/content", () => {
  it("returns 401 without a session", async () => {
    const { wid, page } = await setup();

    await expectError(
      await call(contentPath(wid, page.id)),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("returns the page profile and posts, reading posts with the page token", async () => {
    const { wid, owner, page } = await setup();
    servePage();
    const requests = captureRequests();

    const response = await call(contentPath(wid, page.id), { as: owner });

    expect(response.status).toBe(200);
    const text = await response.text();
    expect(pageContentSchema.parse(JSON.parse(text))).toEqual({
      page: {
        metaId: PAGE_ID,
        name: "Pagina Tienda",
        pictureUrl: "https://scontent.xx.fbcdn.net/page.jpg",
        followersCount: 1200,
      },
      posts: [
        {
          id: `${PAGE_ID}_1`,
          message: "Hola mundo",
          createdTime: "2026-01-21T10:00:00.000Z",
          permalinkUrl: "https://www.facebook.com/9001/posts/1",
          pictureUrl: "https://scontent.xx.fbcdn.net/post.jpg",
        },
      ],
    });
    expect(text).not.toContain(PAGE_TOKEN);
    expect(text).not.toContain(TOKEN);
    const [profileRequest, postsRequest] = requests;
    expect(requests).toHaveLength(2);
    expect(profileRequest!.headers.get("Authorization")).toBe(
      `Bearer ${TOKEN}`,
    );
    expect(new URL(profileRequest!.url).searchParams.get("fields")).toBe(
      "id,name,picture{url},followers_count,access_token",
    );
    expect(postsRequest!.headers.get("Authorization")).toBe(
      `Bearer ${PAGE_TOKEN}`,
    );
    const postsQuery = new URL(postsRequest!.url).searchParams;
    expect(postsQuery.get("limit")).toBe("12");
    expect(postsQuery.get("fields")).toBe(
      "id,message,created_time,permalink_url,full_picture",
    );
  });

  it("lets a viewer read the content", async () => {
    const viewer = await createUser();
    const { workspace } = await createWorkspace({
      members: [{ user: viewer, role: "viewer" }],
    });
    const connection = await createMetaConnection(keyEnv, workspace.id, TOKEN);
    const page = await createMetaAsset(workspace.id, connection.id, {
      kind: "page",
      metaId: PAGE_ID,
    });
    servePage();

    const response = await call(contentPath(workspace.id, page.id), {
      as: viewer,
    });

    expect(response.status).toBe(200);
  });

  it("drops untrusted picture and permalink URLs and keeps empty fields null", async () => {
    const { wid, owner, page } = await setup();
    servePage(
      profile({
        picture: { data: { url: "https://evil.example/page.jpg" } },
        followers_count: undefined,
      }),
      posts([
        post({
          message: undefined,
          permalink_url: "https://evil.example/facebook.com/1",
          full_picture: "http://scontent.xx.fbcdn.net/post.jpg",
        }),
        post({
          id: `${PAGE_ID}_2`,
          permalink_url: "http://www.facebook.com/9001/posts/2",
          full_picture: undefined,
        }),
        post({ id: `${PAGE_ID}_3`, permalink_url: "https://facebook.com/x" }),
      ]),
    );

    const response = await call(contentPath(wid, page.id), { as: owner });

    const body = pageContentSchema.parse(await response.json());
    expect(body.page).toMatchObject({ pictureUrl: null, followersCount: null });
    expect(
      body.posts.map(({ permalinkUrl, pictureUrl, message }) => [
        permalinkUrl,
        pictureUrl,
        message,
      ]),
    ).toEqual([
      [null, null, null],
      [null, null, "Hola mundo"],
      [
        "https://facebook.com/x",
        "https://scontent.xx.fbcdn.net/post.jpg",
        "Hola mundo",
      ],
    ]);
  });

  it("normalises Meta timestamps with a numeric offset to UTC", async () => {
    const { wid, owner, page } = await setup();
    servePage(
      profile(),
      posts([post({ created_time: "2026-01-21T10:00:00-0300" })]),
    );

    const response = await call(contentPath(wid, page.id), { as: owner });

    const body = pageContentSchema.parse(await response.json());
    expect(body.posts[0]!.createdTime).toBe("2026-01-21T13:00:00.000Z");
  });

  it("answers 404 for an unknown asset", async () => {
    const { wid, owner } = await setup();

    await expectError(
      await call(contentPath(wid, "missing"), { as: owner }),
      404,
      "NOT_FOUND",
    );
  });

  it("answers 404 for an asset that is not a page", async () => {
    const { wid, owner, connection } = await setup();
    const adAccount = await createMetaAsset(wid, connection.id, {
      kind: "ad_account",
    });
    const requests = captureRequests();

    await expectError(
      await call(contentPath(wid, adAccount.id), { as: owner }),
      404,
      "NOT_FOUND",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 404 for a page of another workspace", async () => {
    const mine = await setup();
    const other = await setup();
    const requests = captureRequests();

    await expectError(
      await call(contentPath(mine.wid, other.page.id), { as: mine.owner }),
      404,
      "NOT_FOUND",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 502 without reading posts when Meta sends no page token", async () => {
    const { wid, owner, page } = await setup();
    servePage(profile({ access_token: undefined }));
    const requests = captureRequests();

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      502,
      "META_ERROR",
    );

    expect(requests).toHaveLength(1);
  });

  it("answers 502 when Meta refuses the profile for lack of permission", async () => {
    const { wid, owner, page } = await setup();
    server.use(metaFails(PAGE_ID, permissionFixture));

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      502,
      "META_ERROR",
    );
  });

  it("answers 502 on a Meta rate limit", async () => {
    const { wid, owner, page } = await setup();
    server.use(metaFails(PAGE_ID, rateLimitFixture));

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      502,
      "META_ERROR",
    );
  });

  it("answers 409 and flags the connection when the connection token is invalidated", async () => {
    const { wid, owner, connection, page } = await setup();
    server.use(metaFails(PAGE_ID, sessionFixture));

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(await connectionStatus(connection.id)).toBe("reconnect_required");
  });

  it("answers 409 without flagging the connection when the page token is invalidated", async () => {
    const { wid, owner, connection, page } = await setup();
    server.use(
      metaReplies(PAGE_ID, profile()),
      metaFails(`${PAGE_ID}/posts`, sessionFixture),
    );

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(await connectionStatus(connection.id)).toBe("active");
  });

  it("answers 409 without calling Meta when the connection needs reconnecting", async () => {
    const { wid, owner, page } = await setup({ status: "reconnect_required" });
    const requests = captureRequests();

    await expectError(
      await call(contentPath(wid, page.id), { as: owner }),
      409,
      "META_RECONNECT_REQUIRED",
    );

    expect(requests).toHaveLength(0);
  });

  it("answers 429 when the expensive rate limit is hit", async () => {
    const { wid, owner, page } = await setup();

    const response = await call(contentPath(wid, page.id), {
      as: owner,
      env: { ...routeEnv, RL_EXP: { limit: async () => ({ success: false }) } },
    });

    await expectError(response, 429, "RATE_LIMITED");
  });

  it("never logs the page token, on success or on failure", async () => {
    const { wid, owner, page } = await setup();
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    servePage();
    await call(contentPath(wid, page.id), { as: owner });
    server.use(
      metaReplies(PAGE_ID, profile()),
      metaFails(`${PAGE_ID}/posts`, rateLimitFixture),
    );
    await call(contentPath(wid, page.id), { as: owner });
    server.use(
      metaReplies(PAGE_ID, profile()),
      metaReplies(`${PAGE_ID}/posts`, { data: "invalid" }),
    );
    await call(contentPath(wid, page.id), { as: owner });

    const output = log.mock.calls.flat().join("\n");
    expect(output).toContain("meta.request_failed");
    expect(output).toContain("meta.invalid_payload");
    expect(output).not.toContain(PAGE_TOKEN);
    expect(output).not.toContain(TOKEN);
  });
});
