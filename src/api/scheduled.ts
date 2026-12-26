import type { Env } from "./env";
import { logEvent, scrub } from "./lib/logger";
import { insertErrorEvent } from "./repositories/error-events";
import { runCleanup } from "./services/maintenance/cleanup";
import { enqueuePilotRuns } from "./services/maintenance/pilot";
import { enqueueInsightsPrewarm } from "./services/maintenance/prewarm";
import { enqueueWorkspacePurges } from "./services/maintenance/purge";
import { refreshStaleThumbnails } from "./services/maintenance/refresh-thumbnails";
import {
  requeueStalledDataDeletions,
  requeueStalledVideos,
} from "./services/maintenance/requeue-stalled";
import { requeuePendingTags } from "./services/maintenance/retag-pending";
import { rotateTokenKeys } from "./services/maintenance/rotate-keys";

async function recordCronFailure(
  db: D1Database,
  task: string,
  error: unknown,
): Promise<void> {
  const err = error instanceof Error ? error : new Error(String(error));
  const event = {
    route: `cron:${task}`,
    code: "CRON_FAILED",
    message: scrub(err.message),
  };
  try {
    logEvent("error", "cron_failed", { ...event, stack: err.stack });
    await insertErrorEvent(db, { ...event, source: "cron" });
  } catch (recordError) {
    logEvent("error", "error_event_insert_failed", {
      route: event.route,
      message: String(recordError),
    });
  }
}

export async function scheduled(
  controller: ScheduledController,
  env: Env,
): Promise<void> {
  const at = controller.scheduledTime;
  const tasks = {
    cleanup: () => runCleanup(env.DB, at),
    prewarm: () => enqueueInsightsPrewarm(env, at),
    pilot: () => enqueuePilotRuns(env, at),
    purge: () => enqueueWorkspacePurges(env, at),
    rotateKeys: () => rotateTokenKeys(env, at),
    retagPending: () => requeuePendingTags(env, at),
    thumbnails: () => refreshStaleThumbnails(env, at),
    stalledVideos: () => requeueStalledVideos(env, at),
    stalledDataDeletions: () => requeueStalledDataDeletions(env, at),
  };
  const names = Object.keys(tasks) as (keyof typeof tasks)[];
  const results = await Promise.allSettled(names.map((name) => tasks[name]()));
  await Promise.all(
    results.map((result, index) =>
      result.status === "rejected"
        ? recordCronFailure(env.DB, names[index]!, result.reason)
        : undefined,
    ),
  );
}
