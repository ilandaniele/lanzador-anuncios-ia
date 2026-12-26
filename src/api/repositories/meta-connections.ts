import { and, asc, eq, getTableName, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { creatives } from "../../db/schema/creatives";
import { metaAssets, metaConnections } from "../../db/schema/meta";
import type { ConnectionStatus } from "../../shared/constants";
import type { DiscoveredAsset } from "../integrations/meta/read";
import { type AuditEntry, auditStatement } from "./audit";
import { assetSyncStatements } from "./meta-assets";
import { inWorkspace, type Scope } from "./scope";

export type MetaConnectionWrite = Pick<
  typeof metaConnections.$inferInsert,
  | "id"
  | "metaBusinessId"
  | "businessName"
  | "metaUserId"
  | "tokenType"
  | "tokenCiphertext"
  | "tokenIv"
  | "tokenKeyVersion"
  | "tokenExpiresAt"
  | "scopes"
>;

export interface ConnectionTokenInUse {
  workspaceId: string;
  connectionId: string;
  tokenIv: Buffer;
}

export async function setConnectionReconnectRequired(
  db: D1Database,
  { workspaceId, connectionId, tokenIv }: ConnectionTokenInUse,
  code: number,
  at: number,
): Promise<void> {
  await drizzle(db)
    .update(metaConnections)
    .set({
      status: "reconnect_required",
      lastErrorCode: code,
      lastErrorAt: at,
      updatedAt: at,
    })
    .where(
      and(
        eq(metaConnections.id, connectionId),
        eq(metaConnections.workspaceId, workspaceId),
        eq(metaConnections.tokenIv, tokenIv),
        eq(metaConnections.status, "active"),
      ),
    );
}

export async function findConnectionIdByBusiness(
  db: D1Database,
  scope: Scope,
  metaBusinessId: string,
): Promise<string | null> {
  const [row] = await drizzle(db)
    .select({ id: metaConnections.id })
    .from(metaConnections)
    .where(
      and(
        inWorkspace(metaConnections, scope),
        eq(metaConnections.metaBusinessId, metaBusinessId),
      ),
    )
    .limit(1);
  return row?.id ?? null;
}

export async function upsertConnection(
  db: D1Database,
  scope: Scope,
  connection: MetaConnectionWrite,
  at: number,
): Promise<boolean> {
  const { id, metaBusinessId, ...fields } = connection;
  const active = {
    ...fields,
    status: "active",
    lastErrorCode: null,
    lastErrorAt: null,
    connectedBy: scope.userId,
    updatedAt: at,
  };
  const applied = await drizzle(db)
    .insert(metaConnections)
    .values({
      ...active,
      id,
      workspaceId: scope.workspaceId,
      metaBusinessId,
      createdAt: at,
    })
    .onConflictDoUpdate({
      target: [metaConnections.workspaceId, metaConnections.metaBusinessId],
      set: active,
      setWhere: eq(metaConnections.id, id),
    })
    .returning({ id: metaConnections.id });
  return applied.length > 0;
}

export async function saveConnectedAssets(
  db: D1Database,
  scope: Scope,
  connectionId: string,
  assets: DiscoveredAsset[],
  audit: AuditEntry,
  at: number,
): Promise<void> {
  const orm = drizzle(db);
  await orm.batch([
    ...assetSyncStatements(orm, scope, connectionId, assets, at),
    auditStatement(db, audit),
  ]);
}

const outerConnection = (column: "id" | "workspace_id") =>
  sql.raw(`"${getTableName(metaConnections)}"."${column}"`);

const creativeCount = sql<number>`(select count(*) from ${creatives} where ${creatives.workspaceId} = ${outerConnection("workspace_id")} and ${creatives.adAccountAssetId} in (select ${metaAssets.id} from ${metaAssets} where ${metaAssets.connectionId} = ${outerConnection("id")}))`;

export const selectConnections = (db: D1Database, scope: Scope) =>
  drizzle(db)
    .select({
      id: metaConnections.id,
      metaBusinessId: metaConnections.metaBusinessId,
      businessName: metaConnections.businessName,
      status: sql<ConnectionStatus>`${metaConnections.status}`,
      scopes: metaConnections.scopes,
      connectedBy: metaConnections.connectedBy,
      createdAt: metaConnections.createdAt,
      lastErrorCode: metaConnections.lastErrorCode,
      tokenExpiresAt: metaConnections.tokenExpiresAt,
      creativeCount,
    })
    .from(metaConnections)
    .where(inWorkspace(metaConnections, scope))
    .orderBy(asc(metaConnections.createdAt), asc(metaConnections.id));

export type ConnectionRow = Awaited<
  ReturnType<typeof selectConnections>
>[number];

export async function findConnectionSecret(
  db: D1Database,
  scope: Scope,
  connectionId: string,
) {
  const [row] = await drizzle(db)
    .select({
      id: metaConnections.id,
      metaBusinessId: metaConnections.metaBusinessId,
      businessName: metaConnections.businessName,
      status: sql<ConnectionStatus>`${metaConnections.status}`,
      tokenCiphertext: metaConnections.tokenCiphertext,
      tokenIv: metaConnections.tokenIv,
      tokenKeyVersion: metaConnections.tokenKeyVersion,
    })
    .from(metaConnections)
    .where(
      and(
        inWorkspace(metaConnections, scope),
        eq(metaConnections.id, connectionId),
      ),
    )
    .limit(1);
  return row ?? null;
}

export type ConnectionSecret = NonNullable<
  Awaited<ReturnType<typeof findConnectionSecret>>
>;

export async function deleteConnection(
  db: D1Database,
  scope: Scope,
  connectionId: string,
  audit: AuditEntry,
): Promise<void> {
  const orm = drizzle(db);
  await orm.batch([
    orm
      .delete(metaConnections)
      .where(
        and(
          inWorkspace(metaConnections, scope),
          eq(metaConnections.id, connectionId),
        ),
      ),
    auditStatement(db, audit),
  ]);
}

export type MetaUserConnection = {
  id: string;
  workspaceId: string;
  businessName: string | null;
};

export async function markMetaUserReconnectRequired(
  db: D1Database,
  metaUserId: string,
  auditFor: (connection: MetaUserConnection) => AuditEntry,
  at: number,
): Promise<number> {
  const orm = drizzle(db);
  const activeOfMetaUser = and(
    eq(metaConnections.metaUserId, metaUserId),
    eq(metaConnections.status, "active"),
  );
  const connections = await orm
    .select({
      id: metaConnections.id,
      workspaceId: metaConnections.workspaceId,
      businessName: metaConnections.businessName,
    })
    .from(metaConnections)
    .where(activeOfMetaUser);
  if (connections.length === 0) return 0;
  await orm.batch([
    orm
      .update(metaConnections)
      .set({ status: "reconnect_required", updatedAt: at })
      .where(activeOfMetaUser),
    ...connections.map((connection) =>
      auditStatement(db, auditFor(connection)),
    ),
  ]);
  return connections.length;
}
