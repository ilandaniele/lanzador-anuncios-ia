import { logEvent, scrub } from "../../lib/logger";
import { type AuditEntry, writeAudit } from "../../repositories/audit";
import { insertErrorEvent } from "../../repositories/error-events";

export async function auditSuccess(
  db: D1Database,
  audit: AuditEntry,
): Promise<void> {
  try {
    await writeAudit(db, audit);
  } catch (error) {
    const event = {
      route: `audit:${audit.action}`,
      code: "AUDIT_FAILED",
      message: scrub(error instanceof Error ? error.message : String(error)),
    };
    const owner = {
      workspaceId: audit.workspaceId,
      requestId: audit.requestId,
    };
    try {
      logEvent("error", "audit_write_failed", { ...event, ...owner });
      await insertErrorEvent(db, { ...event, ...owner, source: "api" });
    } catch (recordError) {
      logEvent("error", "error_event_insert_failed", {
        route: event.route,
        message: String(recordError),
      });
    }
  }
}
