import { and, asc, eq, inArray, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { creatives } from "../../db/schema/creatives";
import { metaAssets, metaConnections } from "../../db/schema/meta";
import { workspaces } from "../../db/schema/workspaces";
import { billingAllowed } from "./billing-access";
import { inWorkspace, type Scope } from "./scope";

export interface ReadyVideo {
  thumbnailUrl: string | null;
  width: number | null;
  height: number | null;
  formatWarning: "horizontal" | null;
}

const processingVideo = (scope: Scope, id: string) =>
  and(
    inWorkspace(creatives, scope),
    eq(creatives.id, id),
    eq(creatives.kind, "video"),
    eq(creatives.status, "processing"),
  );

export async function findProcessingVideo(
  db: D1Database,
  scope: Scope,
  id: string,
) {
  const [row] = await drizzle(db)
    .select({
      adAccountAssetId: creatives.adAccountAssetId,
      metaVideoId: creatives.metaVideoId,
    })
    .from(creatives)
    .where(processingVideo(scope, id))
    .limit(1);
  return row ?? null;
}

export async function markVideoReady(
  db: D1Database,
  scope: Scope,
  id: string,
  { thumbnailUrl, width, height, formatWarning }: ReadyVideo,
  at: number,
): Promise<void> {
  await drizzle(db)
    .update(creatives)
    .set({
      status: "ready",
      thumbnailUrl,
      thumbnailRefreshedAt: thumbnailUrl ? at : null,
      formatWarning,
      ...(width && height ? { width, height } : {}),
      updatedAt: at,
    })
    .where(processingVideo(scope, id));
}

export async function markVideoFailed(
  db: D1Database,
  scope: Scope,
  id: string,
  error: string,
  at: number,
): Promise<void> {
  await drizzle(db)
    .update(creatives)
    .set({ status: "failed", error, updatedAt: at })
    .where(processingVideo(scope, id));
}

export const selectStalledVideos = (
  db: D1Database,
  { at, updatedBefore }: { at: number; updatedBefore: number },
  limit: number,
) =>
  drizzle(db)
    .select({ id: creatives.id, workspaceId: creatives.workspaceId })
    .from(creatives)
    .innerJoin(
      metaAssets,
      and(
        eq(metaAssets.id, creatives.adAccountAssetId),
        eq(metaAssets.workspaceId, creatives.workspaceId),
      ),
    )
    .innerJoin(
      metaConnections,
      and(
        eq(metaConnections.id, metaAssets.connectionId),
        eq(metaConnections.workspaceId, creatives.workspaceId),
      ),
    )
    .innerJoin(workspaces, eq(workspaces.id, creatives.workspaceId))
    .where(
      and(
        eq(creatives.status, "processing"),
        eq(creatives.kind, "video"),
        lt(creatives.updatedAt, updatedBefore),
        eq(metaAssets.enabled, 1),
        eq(metaConnections.status, "active"),
        eq(workspaces.status, "active"),
        billingAllowed(at),
      ),
    )
    .orderBy(asc(creatives.updatedAt))
    .limit(limit);

export async function touchStalledVideos(
  db: D1Database,
  ids: string[],
  at: number,
): Promise<void> {
  if (ids.length === 0) return;
  await drizzle(db)
    .update(creatives)
    .set({ updatedAt: at })
    .where(and(inArray(creatives.id, ids), eq(creatives.status, "processing")));
}
