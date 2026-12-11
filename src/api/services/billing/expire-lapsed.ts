import { now } from "../../lib/time";
import type { Scope } from "../../repositories/scope";
import { cancelLapsedImpultiendaSubscriptions } from "../../repositories/subscriptions";
import { manualAuditEntry } from "../audit-entry";

export const expireLapsedSubscriptions = (
  db: D1Database,
  scope: Scope,
  requestId: string,
) =>
  cancelLapsedImpultiendaSubscriptions(
    db,
    scope,
    now(),
    manualAuditEntry(scope, requestId, {
      action: "billing.subscription.expire",
      objectType: "subscription",
      detail: { reason: "lapsed" },
    }),
  );
