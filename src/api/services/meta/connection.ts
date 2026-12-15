import type { Env } from "../../env";
import { conflict, notFound } from "../../lib/errors";
import { now } from "../../lib/time";
import { aadFor, decryptToken } from "../../lib/token-crypto";
import {
  createGraph,
  type GraphConnection,
} from "../../integrations/meta/client";
import { findEnabledAdAccount } from "../../repositories/meta-assets";
import {
  type ConnectionSecret,
  setConnectionReconnectRequired,
} from "../../repositories/meta-connections";
import type { Scope } from "../../repositories/scope";

type ConnectionEnv = Pick<
  Env,
  "GRAPH_API_VERSION" | "META_APP_SECRET" | "TOKEN_ENC_KEY_CURRENT"
>;

export function markReconnectRequired(
  db: D1Database,
  workspaceId: string,
  connectionId: string,
  code: number,
): Promise<void> {
  return setConnectionReconnectRequired(
    db,
    workspaceId,
    connectionId,
    code,
    now(),
  );
}

export function graphForConnection(
  db: D1Database,
  env: ConnectionEnv,
  conn: GraphConnection,
) {
  return createGraph(env, conn, {
    onSessionError: (error) =>
      markReconnectRequired(
        db,
        conn.workspaceId,
        conn.connectionId,
        error.code,
      ),
  });
}

export const graphForPageToken = (
  env: ConnectionEnv,
  scope: Scope,
  connectionId: string,
  token: string,
) =>
  createGraph(env, {
    token,
    connectionId,
    workspaceId: scope.workspaceId,
  });

export const decryptConnectionToken = (
  env: ConnectionEnv,
  workspaceId: string,
  connection: Pick<
    ConnectionSecret,
    "id" | "tokenCiphertext" | "tokenIv" | "tokenKeyVersion"
  >,
) =>
  decryptToken(
    env,
    {
      ciphertext: new Uint8Array(connection.tokenCiphertext),
      iv: new Uint8Array(connection.tokenIv),
      keyVersion: connection.tokenKeyVersion,
    },
    aadFor("meta_connections", connection.id, workspaceId),
  );

export async function graphForStoredConnection(
  db: D1Database,
  env: ConnectionEnv,
  scope: Scope,
  connection: Pick<
    ConnectionSecret,
    "id" | "status" | "tokenCiphertext" | "tokenIv" | "tokenKeyVersion"
  >,
) {
  if (connection.status !== "active") {
    throw conflict("META_RECONNECT_REQUIRED");
  }
  const token = await decryptConnectionToken(
    env,
    scope.workspaceId,
    connection,
  );
  return graphForConnection(db, env, {
    token,
    connectionId: connection.id,
    workspaceId: scope.workspaceId,
  });
}

export async function getGraphForAsset(
  db: D1Database,
  env: ConnectionEnv,
  scope: Scope,
  adAccountAssetId: string,
) {
  const row = await findEnabledAdAccount(db, scope, adAccountAssetId);
  if (!row) throw notFound();
  const { asset, connection } = row;
  const graph = await graphForStoredConnection(db, env, scope, connection);
  return { graph, asset };
}

export function assertAssetAccount(
  asset: { metaId: string },
  metaAccountId: string,
) {
  if (asset.metaId !== `act_${metaAccountId}`) throw notFound();
}
