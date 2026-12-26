import type { Env } from "../../env";
import { fulfilledValues, throwFirstRejection } from "../../lib/settled";
import { HOUR_MS } from "../../lib/time";
import {
  selectStalledVideos,
  touchStalledVideos,
} from "../../repositories/creative-videos";
import { selectStalledDataDeletionIds } from "../../repositories/data-deletion-requests";
import { enqueueJob } from "../jobs";

const STALLED_AFTER_MS = HOUR_MS;
const REQUEUES_PER_RUN = 25;

type RequeueEnv = Pick<Env, "DB" | "JOB_WF">;

export async function requeueStalledVideos(
  env: RequeueEnv,
  at: number,
): Promise<void> {
  const stalled = await selectStalledVideos(
    env.DB,
    { at, updatedBefore: at - STALLED_AFTER_MS },
    REQUEUES_PER_RUN,
  );
  const hour = Math.floor(at / HOUR_MS);
  const results = await Promise.allSettled(
    stalled.map(async ({ id, workspaceId }) => {
      await enqueueJob(env, {
        kind: "meta_video_status",
        key: `${id}-${hour}`,
        workspaceId,
        payload: { creativeId: id },
      });
      return id;
    }),
  );
  await touchStalledVideos(env.DB, fulfilledValues(results), at);
  throwFirstRejection(results);
}

export async function requeueStalledDataDeletions(
  env: RequeueEnv,
  at: number,
): Promise<void> {
  const ids = await selectStalledDataDeletionIds(
    env.DB,
    at - STALLED_AFTER_MS,
    REQUEUES_PER_RUN,
  );
  const hour = Math.floor(at / HOUR_MS);
  const results = await Promise.allSettled(
    ids.map((id) =>
      enqueueJob(env, {
        kind: "meta_disconnect_cleanup",
        key: `${id}-${hour}`,
        workspaceId: null,
        payload: { requestId: id },
      }),
    ),
  );
  throwFirstRejection(results);
}
