import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/api/app";
import { aiUsage } from "../../src/db/schema/ops";
import { COPY_LIMITS } from "../../src/shared/constants";
import { productDraftSchema } from "../../src/shared/schemas/products";
import { api, expectError } from "../helpers/factory";
import { FakeAiProvider } from "../helpers/fake-ai-provider";
import { landingResponds } from "../helpers/msw/landing";
import { server } from "../helpers/msw/server";
import { seedWorkspaceWithRoles } from "../helpers/tenant-pair";
import { blockedLimiter, openLimiter, ORIGIN } from "./pipeline/helpers";

const app = createApp();
const db = drizzle(env.DB);
const LANDING = "https://tienda.example.test/producto";
const openLimits = {
  RL_IP: openLimiter,
  RL_USER: openLimiter,
  RL_EXP: openLimiter,
};

type Caller = NonNullable<Parameters<typeof api>[2]>;

const html = (body: string) =>
  http.get(LANDING, () =>
    HttpResponse.html(
      `<html><head><title>Zapatillas Aire</title></head><body>${body}</body></html>`,
    ),
  );

const draftReply = (overrides: Record<string, unknown> = {}) => ({
  text: JSON.stringify({
    name: "Zapatillas Aire",
    primaryText: "Corré más liviano todos los días",
    headline: "Zapatillas Aire",
    description: "",
    cta: "SHOP_NOW",
    ...overrides,
  }),
});

const draft = (
  workspaceId: string,
  provider: FakeAiProvider,
  { body = { landingUrl: LANDING }, ...options }: Caller = {},
) =>
  api(app, `/api/w/${workspaceId}/products/draft-from-landing`, {
    method: "POST",
    body,
    ...options,
    env: { ...openLimits, AI_PROVIDER: provider, ...options.env },
  });

const usageRows = (workspaceId: string) =>
  db.select().from(aiUsage).where(eq(aiUsage.workspaceId, workspaceId));

describe("POST /products/draft-from-landing", () => {
  it("returns a draft built from the landing text and records copy usage", async () => {
    server.use(html("<h1>Zapatillas livianas</h1><script>x()</script>"));
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider({ generateText: [draftReply()] });

    const response = await draft(workspace.id, provider, { as: users.editor });

    expect(response.status).toBe(200);
    expect(productDraftSchema.parse(await response.json())).toMatchObject({
      name: "Zapatillas Aire",
      cta: "SHOP_NOW",
    });
    const [call] = provider.callsTo("generateText");
    const { prompt } = call!.input as { prompt: string };
    expect(prompt).toContain("Zapatillas livianas");
    expect(prompt).not.toContain("x()");
    expect(await usageRows(workspace.id)).toMatchObject([
      { feature: "copy", userId: users.editor.id },
    ]);
  });

  it("retries once when the draft exceeds the limits", async () => {
    server.use(html("<p>Zapatillas</p>"));
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider({
      generateText: [
        draftReply({ headline: "h".repeat(COPY_LIMITS.headline + 5) }),
        draftReply({ headline: "Titular corto" }),
      ],
    });

    const response = await draft(workspace.id, provider, { as: users.admin });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ headline: "Titular corto" });
    expect(provider.callsTo("generateText")).toHaveLength(2);
  });

  it("truncates fields that still exceed the limits after the retry", async () => {
    server.use(html("<p>Zapatillas</p>"));
    const { workspace, users } = await seedWorkspaceWithRoles();
    const tooLong = draftReply({
      headline: "h".repeat(COPY_LIMITS.headline + 5),
    });
    const provider = new FakeAiProvider({ generateText: [tooLong, tooLong] });

    const response = await draft(workspace.id, provider, { as: users.owner });

    const body = productDraftSchema.parse(await response.json());
    expect(body.headline).toHaveLength(COPY_LIMITS.headline);
  });

  it("answers 502 AI_UPSTREAM for an invalid model reply", async () => {
    server.use(html("<p>Zapatillas</p>"));
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider({ generateText: [{ text: "nope" }] });

    await expectError(
      await draft(workspace.id, provider, { as: users.editor }),
      502,
      "AI_UPSTREAM",
    );
  });

  it.each([
    ["not a url", { landingUrl: "nope" }],
    ["http scheme", { landingUrl: "http://tienda.example.test/" }],
    ["missing url", {}],
  ])("answers 400 for %s", async (_label, body) => {
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider();

    await expectError(
      await draft(workspace.id, provider, { as: users.editor, body }),
      400,
      "VALIDATION",
    );
    expect(provider.calls).toHaveLength(0);
  });

  it("answers 401 without a session", async () => {
    const { workspace } = await seedWorkspaceWithRoles();

    await expectError(
      await draft(workspace.id, new FakeAiProvider()),
      401,
      "UNAUTHENTICATED",
    );
  });

  it("answers 403 for a viewer", async () => {
    const { workspace, users } = await seedWorkspaceWithRoles();

    await expectError(
      await draft(workspace.id, new FakeAiProvider(), { as: users.viewer }),
      403,
      "FORBIDDEN_ROLE",
    );
  });

  it("answers 429 when the EXP limiter blocks", async () => {
    const { workspace, users } = await seedWorkspaceWithRoles();

    await expectError(
      await draft(workspace.id, new FakeAiProvider(), {
        as: users.editor,
        env: { RL_EXP: blockedLimiter },
      }),
      429,
      "RATE_LIMITED",
    );
  });

  it.each([
    ["an http error", landingResponds(LANDING, 500)],
    [
      "a non html response",
      http.get(LANDING, () => HttpResponse.json({ ok: true })),
    ],
    ["a network failure", http.get(LANDING, () => HttpResponse.error())],
  ])("answers 422 LANDING_UNREADABLE for %s", async (_label, handler) => {
    server.use(handler);
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider();

    await expectError(
      await draft(workspace.id, provider, { as: users.editor }),
      422,
      "LANDING_UNREADABLE",
    );
    expect(provider.calls).toHaveLength(0);
  });

  it.each([
    ["an ip literal", "https://127.0.0.1/admin"],
    ["an internal host", "https://panel.internal/"],
    ["the app host", `${ORIGIN}/api/me`],
  ])("blocks %s without fetching it", async (_label, landingUrl) => {
    const { workspace, users } = await seedWorkspaceWithRoles();
    const provider = new FakeAiProvider();

    await expectError(
      await draft(workspace.id, provider, {
        as: users.editor,
        body: { landingUrl },
      }),
      422,
      "LANDING_UNREADABLE",
    );
    expect(provider.calls).toHaveLength(0);
  });

  it("blocks a redirect to an internal address", async () => {
    server.use(landingResponds(LANDING, 302, "https://127.0.0.1/admin"));
    const { workspace, users } = await seedWorkspaceWithRoles();

    await expectError(
      await draft(workspace.id, new FakeAiProvider(), { as: users.editor }),
      422,
      "LANDING_UNREADABLE",
    );
  });
});
