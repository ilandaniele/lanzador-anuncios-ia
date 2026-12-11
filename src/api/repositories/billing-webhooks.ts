import { and, eq, inArray, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { plans } from "../../db/schema/auth";
import {
  billingWebhookDeliveries,
  subscriptions,
} from "../../db/schema/billing";
import type {
  BillingProvider,
  PaidPlanId,
  SubscriptionStatus,
} from "../../shared/billing";
import { auditStatementFrom, type AuditEntry } from "./audit";
import { isUniqueViolationOn } from "./db-errors";
import {
  activePaidPlans,
  type SubscriptionChange,
  subscriptionUpdateStatements,
} from "./subscriptions";

export type WebhookDelivery = {
  id: string;
  provider: BillingProvider;
  at: number;
};

export async function findPlansByImpultiendaProducts(
  db: D1Database,
  productIds: string[],
) {
  if (productIds.length === 0) return [];
  return drizzle(db)
    .select({
      id: sql<PaidPlanId>`${plans.id}`,
      currency: plans.currency,
      priceMonthlyMinor: plans.priceMonthlyMinor,
      impultiendaProductId: plans.impultiendaProductId,
    })
    .from(plans)
    .where(
      and(activePaidPlans, inArray(plans.impultiendaProductId, productIds)),
    );
}

export async function findImpultiendaSubscription(
  db: D1Database,
  lookup: {
    providerSubscriptionIds: string[];
    subscriptionId: string | null;
    planId: PaidPlanId | null;
  },
) {
  const { providerSubscriptionIds, subscriptionId, planId } = lookup;
  const matchesIdentity = or(
    providerSubscriptionIds.length > 0
      ? inArray(subscriptions.providerSubscriptionId, providerSubscriptionIds)
      : undefined,
    subscriptionId
      ? and(
          eq(subscriptions.id, subscriptionId),
          planId ? eq(subscriptions.planId, planId) : undefined,
        )
      : undefined,
  );
  if (!matchesIdentity) return null;
  const [row] = await drizzle(db)
    .select({
      id: subscriptions.id,
      workspaceId: subscriptions.workspaceId,
      planId: sql<PaidPlanId>`${subscriptions.planId}`,
      status: sql<SubscriptionStatus>`${subscriptions.status}`,
      providerSubscriptionId: subscriptions.providerSubscriptionId,
      paidUntil: subscriptions.paidUntil,
    })
    .from(subscriptions)
    .where(and(eq(subscriptions.provider, "impultienda"), matchesIdentity))
    .limit(1);
  return row ?? null;
}

export async function applyWebhookChange(
  db: D1Database,
  delivery: WebhookDelivery,
  change: SubscriptionChange,
  audit: AuditEntry,
): Promise<"applied" | "duplicate"> {
  const orm = drizzle(db);
  try {
    await orm.batch([
      orm.insert(billingWebhookDeliveries).values({
        id: delivery.id,
        provider: delivery.provider,
        receivedAt: delivery.at,
      }),
      ...subscriptionUpdateStatements(db, change),
      auditStatementFrom(
        db,
        audit,
        subscriptions,
        and(
          eq(subscriptions.id, change.id),
          eq(subscriptions.status, change.status),
          eq(subscriptions.updatedAt, change.at),
        )!,
      ),
    ]);
    return "applied";
  } catch (error) {
    if (isUniqueViolationOn(error, "billing_webhook_deliveries.id")) {
      return "duplicate";
    }
    throw error;
  }
}
