import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { queueLaunch } from "../../../src/api/repositories/launch-run";
import { expectError } from "../../helpers/factory";
import { openLimiter } from "../pipeline/helpers";
import {
  call,
  itemRows,
  launchRow,
  setup,
  simulate,
} from "../workflows/launch-fixture";

const newItems = (total: number) =>
  Array.from({ length: total }, (_, index) => ({
    source: "upload",
    adName: `Anuncio ${index + 1}`,
  }));

async function simulated() {
  const context = await setup(1);
  await simulate(context);
  const row = await launchRow(context.launch.id);
  const queue = (
    items: ReturnType<typeof newItems>,
    planHash = row.planHash!,
  ) =>
    queueLaunch(
      env.DB,
      { workspaceId: context.wid, userId: context.editor.id, role: "editor" },
      context.launch.id,
      {
        planHash,
        draftUpdatedAt: row.updatedAt,
        attempt: 1,
        workflowInstanceId: `launch-${context.launch.id}-1`,
        items,
      },
    );
  return { context, queue };
}

describe("queueLaunch", () => {
  it("queues 30 items without exceeding the D1 parameter limit", async () => {
    const { context, queue } = await simulated();

    expect(await queue(newItems(30))).toBe(true);

    const items = await itemRows(context.launch.id);
    expect(items.map(({ position }) => position)).toEqual(
      Array.from({ length: 30 }, (_, index) => index),
    );
    expect(await launchRow(context.launch.id)).toMatchObject({
      status: "queued",
      itemsTotal: 30,
    });
  });

  it("leaves the launch simulated when an item cannot be inserted", async () => {
    const { context, queue } = await simulated();

    await expect(
      queue([...newItems(12), { source: "unknown", adName: "Roto" }]),
    ).rejects.toThrow();

    expect((await launchRow(context.launch.id)).status).toBe("simulated");
    expect(await itemRows(context.launch.id)).toEqual([]);
  });

  it("inserts nothing when the plan changed", async () => {
    const { context, queue } = await simulated();

    expect(await queue(newItems(12), "stale")).toBe(false);

    expect(await itemRows(context.launch.id)).toEqual([]);
  });

  it("keeps the queued items when queued twice", async () => {
    const { context, queue } = await simulated();
    await queue(newItems(12));
    const first = await itemRows(context.launch.id);

    expect(await queue(newItems(12))).toBe(false);

    expect(await itemRows(context.launch.id)).toEqual(first);
  });
});

describe("start when the workflow cannot be created", () => {
  it("marks the launch as failed", async () => {
    const context = await setup(1);
    const planHash = await simulate(context);
    const brokenWorkflow = {
      create: async () => {
        throw new Error("workflows down");
      },
      get: async () => {
        throw new Error("not found");
      },
    } as unknown as Workflow;

    const response = await call(context, "start", {
      body: { confirm: true, planHash },
      env: {
        RL_IP: openLimiter,
        RL_USER: openLimiter,
        RL_EXP: openLimiter,
        LAUNCH_WF: brokenWorkflow,
      },
    });

    await expectError(response, 500, "INTERNAL");
    expect(await launchRow(context.launch.id)).toMatchObject({
      status: "failed",
      errorCode: "INTERNAL",
    });
  });
});
