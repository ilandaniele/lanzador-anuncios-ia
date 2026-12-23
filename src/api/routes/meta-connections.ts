import { Hono } from "hono";
import {
  disconnectRequestSchema,
  listAssetsQuerySchema,
  patchAssetsRequestSchema,
} from "../../shared/schemas/meta-connections";
import { parseJson, parseQuery } from "../lib/validate";
import { member } from "../middleware/member";
import { expensiveRateLimit } from "../middleware/rate-limit";
import { listAssets, patchAssets } from "../services/meta/assets";
import { businessAssets, listBusinesses } from "../services/meta/businesses";
import {
  disconnectMeta,
  listConnections,
  refreshConnectionAssets,
} from "../services/meta/connections";
import { pageContent } from "../services/meta/page-content";
import type { AppEnv } from "../types";
import { metaIdParam } from "./meta-campaigns";

export const metaConnectionRoutes = new Hono<AppEnv>()
  .get("/w/:wid/meta/connections", ...member("viewer"), async (c) =>
    c.json(await listConnections(c.env.DB, c.get("scope")!)),
  )
  .get("/w/:wid/meta/assets", ...member("viewer"), async (c) =>
    c.json(
      await listAssets(
        c.env.DB,
        c.get("scope")!,
        parseQuery(c, listAssetsQuerySchema),
      ),
    ),
  )
  .patch("/w/:wid/meta/assets", ...member("admin"), async (c) =>
    c.json(
      await patchAssets(
        c.env.DB,
        c.get("scope")!,
        c.get("requestId"),
        await parseJson(c, patchAssetsRequestSchema),
      ),
    ),
  )
  .post(
    "/w/:wid/meta/connections/:id/refresh-assets",
    ...member("admin"),
    expensiveRateLimit,
    async (c) =>
      c.json(
        await refreshConnectionAssets(
          c.env,
          c.get("scope")!,
          c.req.param("id"),
          c.get("requestId"),
        ),
      ),
  )
  .get(
    "/w/:wid/meta/pages/:assetId/content",
    ...member("viewer"),
    expensiveRateLimit,
    async (c) =>
      c.json(await pageContent(c.env, c.get("scope")!, c.req.param("assetId"))),
  )
  .get(
    "/w/:wid/meta/connections/:id/businesses",
    ...member("admin"),
    expensiveRateLimit,
    async (c) =>
      c.json(await listBusinesses(c.env, c.get("scope")!, c.req.param("id"))),
  )
  .get(
    "/w/:wid/meta/connections/:id/businesses/:businessId/assets",
    ...member("admin"),
    expensiveRateLimit,
    async (c) =>
      c.json(
        await businessAssets(
          c.env,
          c.get("scope")!,
          c.req.param("id"),
          metaIdParam(c.req.param("businessId")),
        ),
      ),
  )
  .delete("/w/:wid/meta/connections/:id", ...member("admin"), async (c) => {
    await parseJson(c, disconnectRequestSchema);
    await disconnectMeta(
      c.env,
      c.get("scope")!,
      c.req.param("id"),
      c.get("requestId"),
    );
    return c.body(null, 204);
  });
