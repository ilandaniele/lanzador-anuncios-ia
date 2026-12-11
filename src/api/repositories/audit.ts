import { and, desc, eq, gte, lt, lte, or, type SQL, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { users } from "../../db/schema/auth";
import { auditLog } from "../../db/schema/ops";
import type {
  AuditActorType,
  AuditOrigin,
  AuditResult,
} from "../../shared/constants";
import { newId } from "../lib/ids";
import { now } from "../lib/time";
import { inWorkspace, type Scope } from "./scope";

export type AuditEntry = {
  workspaceId: string | null;
  actorUserId: string | null;
  actorType: AuditActorType;
  origin: AuditOrigin;
  action: string;
  objectType?: string;
  objectMetaId?: string;
  objectName?: string;
  adAccountMetaId?: string;
  launchId?: string;
  result?: AuditResult;
  detail?: Record<string, unknown>;
  requestId?: string;
};

const auditRow = (entry: AuditEntry) => ({
  ...entry,
  id: newId(),
  result: entry.result ?? "ok",
  detail: entry.detail ? JSON.stringify(entry.detail) : null,
  createdAt: now(),
});

export const auditStatement = (db: D1Database, entry: AuditEntry) =>
  drizzle(db).insert(auditLog).values(auditRow(entry));

const bound = <Value extends string | number | null>(
  value: Value | undefined,
  alias: string,
) => sql<Value | null>`${value ?? null}`.as(alias);

export const auditStatementFrom = (
  db: D1Database,
  entry: AuditEntry,
  from: SQLiteTable,
  where: SQL,
) => {
  const row = auditRow(entry);
  const orm = drizzle(db);
  return orm.insert(auditLog).select(
    orm
      .select({
        id: bound(row.id, "id"),
        workspaceId: bound(row.workspaceId, "workspace_id"),
        actorUserId: bound(row.actorUserId, "actor_user_id"),
        actorType: bound(row.actorType, "actor_type"),
        origin: bound(row.origin, "origin"),
        action: bound(row.action, "action"),
        objectType: bound(row.objectType, "object_type"),
        objectMetaId: bound(row.objectMetaId, "object_meta_id"),
        objectName: bound(row.objectName, "object_name"),
        adAccountMetaId: bound(row.adAccountMetaId, "ad_account_meta_id"),
        launchId: bound(row.launchId, "launch_id"),
        result: bound(row.result, "result"),
        detail: bound(row.detail, "detail"),
        requestId: bound(row.requestId, "request_id"),
        createdAt: bound(row.createdAt, "created_at"),
      })
      .from(from)
      .where(where)
      .limit(1),
  );
};

export async function writeAudit(
  db: D1Database,
  entry: AuditEntry,
): Promise<void> {
  await auditStatement(db, entry);
}

export type AuditListQuery = {
  origin?: AuditOrigin;
  action?: string;
  objectId?: string;
  actorUserId?: string;
  from?: number;
  to?: number;
  after?: { id: string; sortValue: number };
  size: number;
};

const olderThan = ({ id, sortValue }: { id: string; sortValue: number }) =>
  or(
    lt(auditLog.createdAt, sortValue),
    and(eq(auditLog.createdAt, sortValue), lt(auditLog.id, id)),
  );

export const selectAuditEntries = (
  db: D1Database,
  scope: Scope,
  {
    origin,
    action,
    objectId,
    actorUserId,
    from,
    to,
    after,
    size,
  }: AuditListQuery,
) =>
  drizzle(db)
    .select({
      id: auditLog.id,
      actorEmail: sql<
        string | null
      >`CASE WHEN ${auditLog.actorType} = 'superadmin'
        THEN NULL ELSE ${users.email} END`,
      origin: sql<AuditOrigin>`${auditLog.origin}`,
      action: auditLog.action,
      objectType: auditLog.objectType,
      objectMetaId: auditLog.objectMetaId,
      objectName: auditLog.objectName,
      result: sql<AuditResult>`${auditLog.result}`,
      detail: auditLog.detail,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .leftJoin(users, eq(users.id, auditLog.actorUserId))
    .where(
      and(
        inWorkspace(auditLog, scope),
        origin ? eq(auditLog.origin, origin) : undefined,
        action ? eq(auditLog.action, action) : undefined,
        objectId ? eq(auditLog.objectMetaId, objectId) : undefined,
        actorUserId ? eq(auditLog.actorUserId, actorUserId) : undefined,
        from === undefined ? undefined : gte(auditLog.createdAt, from),
        to === undefined ? undefined : lte(auditLog.createdAt, to),
        after ? olderThan(after) : undefined,
      ),
    )
    .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
    .limit(size + 1);

export type AuditRow = Awaited<ReturnType<typeof selectAuditEntries>>[number];
