import { createScheduledController } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { describe, expect, it } from "vitest";
import { scheduled } from "../../../src/api/scheduled";
import { selectStaleThumbnails } from "../../../src/api/repositories/thumbnails";
import { creatives } from "../../../src/db/schema/creatives";
import { dataDeletionRequests } from "../../../src/db/schema/ops";
import {
  createCreative,
  createMetaAsset,
  createMetaConnection,
  createWorkspace,
} from "../../helpers/factory";

const db = drizzle(env.DB);
const HOUR = 3_600_000;
const NOW = Date.now();
const HOUR_KEY = Math.floor(NOW / HOUR);

type EnqueuedJob = { id: string; params: Record<string, unknown> };

const runScheduled = async ({ failing = false } = {}) => {
  const created: EnqueuedJob[] = [];
  const binding = {
    create: async (job: EnqueuedJob) => {
      if (failing) throw new Error("queue down");
      created.push(job);
    },
    get: async () => {
      throw new Error("not found");
    },
  } as unknown as Workflow;
  await scheduled(createScheduledController({ scheduledTime: NOW }), {
    ...env,
    JOB_WF: binding,
  });
  return created.map(({ id }) => id);
};

async function seedAccount({ connectionStatus = "active" } = {}) {
  const { workspace } = await createWorkspace();
  const connection = await createMetaConnection(env, workspace.id, "EAABcron", {
    status: connectionStatus,
  });
  const asset = await createMetaAsset(workspace.id, connection.id, {
    enabled: 1,
  });
  return { workspaceId: workspace.id, assetId: asset.id };
}

const seedVideo = (
  { workspaceId, assetId }: { workspaceId: string; assetId: string },
  overrides: Partial<typeof creatives.$inferInsert>,
) =>
  createCreative(workspaceId, assetId, {
    kind: "video",
    contentType: "video/mp4",
    metaImageHash: null,
    metaVideoId: crypto.randomUUID(),
    aiStatus: "done",
    ...overrides,
  });

describe("videos stuck in processing", () => {
  const jobIdOf = (creativeId: string) =>
    `meta_video_status-${creativeId}-${HOUR_KEY}`;

  it("requeues an old one with a new key, only once", async () => {
    const account = await seedAccount();
    const stuck = await seedVideo(account, {
      status: "processing",
      updatedAt: NOW - 2 * HOUR,
    });
    const polling = await seedVideo(account, {
      status: "processing",
      updatedAt: NOW - HOUR / 4,
    });

    const first = await runScheduled();
    const second = await runScheduled();

    expect(first).toContain(jobIdOf(stuck.id));
    expect(first).not.toContain(jobIdOf(polling.id));
    expect(second).not.toContain(jobIdOf(stuck.id));
  });

  it("keeps it due when the enqueue fails", async () => {
    const stuck = await seedVideo(await seedAccount(), {
      status: "processing",
      updatedAt: NOW - 2 * HOUR,
    });

    await runScheduled({ failing: true });

    expect(await runScheduled()).toContain(jobIdOf(stuck.id));
  });

  it("leaves videos of a connection that needs reconnecting", async () => {
    const stuck = await seedVideo(
      await seedAccount({ connectionStatus: "reconnect_required" }),
      { status: "processing", updatedAt: NOW - 2 * HOUR },
    );

    expect(await runScheduled()).not.toContain(jobIdOf(stuck.id));
  });
});

describe("thumbnails never refreshed", () => {
  it("selects a ready video without a refresh date", async () => {
    const account = await seedAccount();
    const video = await seedVideo(account, {
      status: "ready",
      thumbnailRefreshedAt: null,
    });
    const image = await createCreative(account.workspaceId, account.assetId);

    const selected = await selectStaleThumbnails(
      env.DB,
      { at: NOW, refreshedBefore: NOW - 20 * HOUR },
      200,
    );
    const ids = selected.map(({ id }) => id);
    await db
      .update(creatives)
      .set({ status: "archived" })
      .where(eq(creatives.id, video.id));

    expect(ids).toContain(video.id);
    expect(ids).not.toContain(image.id);
  });
});

describe("data deletion requests left as received", () => {
  const seedRequest = async (createdAt: number, status = "received") => {
    const id = crypto.randomUUID();
    await db.insert(dataDeletionRequests).values({
      id,
      confirmationCode: id.slice(0, 16),
      metaUserId: "100000000000999",
      status,
      createdAt,
    });
    return id;
  };

  it("requeues only the old ones", async () => {
    const old = await seedRequest(NOW - 2 * HOUR);
    const recent = await seedRequest(NOW - HOUR / 4);
    const done = await seedRequest(NOW - 2 * HOUR, "done");

    const ids = await runScheduled();

    const jobIdOf = (id: string) => `meta_disconnect_cleanup-${id}-${HOUR_KEY}`;
    expect(ids).toContain(jobIdOf(old));
    expect(ids).not.toContain(jobIdOf(recent));
    expect(ids).not.toContain(jobIdOf(done));
  });
});
