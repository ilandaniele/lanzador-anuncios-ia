import { Hono } from "hono";
import {
  accountingQuerySchema,
  updateAccountingSettingsRequestSchema,
} from "../../shared/schemas/accounting";
import { parseJson, parseQuery } from "../lib/validate";
import { member } from "../middleware/member";
import {
  getAccounting,
  getAccountingSettings,
  putAccountingSettings,
} from "../services/accounting/accounting";
import type { AppEnv } from "../types";

export const accountingRoutes = new Hono<AppEnv>()
  .get("/w/:wid/accounting", ...member("viewer"), async (c) =>
    c.json(
      await getAccounting(
        c.env,
        c.get("scope")!,
        parseQuery(c, accountingQuerySchema),
      ),
    ),
  )
  .get("/w/:wid/accounting/settings", ...member("viewer"), async (c) =>
    c.json(await getAccountingSettings(c.env.DB, c.get("scope")!)),
  )
  .put("/w/:wid/accounting/settings", ...member("admin"), async (c) =>
    c.json(
      await putAccountingSettings(
        c.env.DB,
        c.get("scope")!,
        await parseJson(c, updateAccountingSettingsRequestSchema),
        c.get("requestId"),
      ),
    ),
  );
