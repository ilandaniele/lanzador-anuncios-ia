import type {
  MetaBusinessAssetsDto,
  MetaBusinessDto,
} from "../../../shared/schemas/meta-connections";
import type { Env } from "../../env";
import {
  type BusinessAsset,
  fetchBusinessAssets,
  fetchBusinesses,
} from "../../integrations/meta/businesses";
import type { Graph } from "../../integrations/meta/client";
import { notFound } from "../../lib/errors";
import { selectConnectionAssets } from "../../repositories/meta-assets";
import type { ConnectionSecret } from "../../repositories/meta-connections";
import type { Scope } from "../../repositories/scope";
import { graphForStoredConnection } from "./connection";
import { findConnectionOrThrow } from "./connections";
import { rethrowMetaError } from "./meta-error";

type StoredBusiness = Pick<ConnectionSecret, "metaBusinessId" | "businessName">;

const storedBusiness = ({
  metaBusinessId,
  businessName,
}: StoredBusiness): MetaBusinessDto => ({
  metaId: metaBusinessId,
  name: businessName ?? metaBusinessId,
});

async function loadBusinesses(
  graph: Graph,
  connection: StoredBusiness,
): Promise<MetaBusinessDto[]> {
  const listed = await fetchBusinesses(graph).catch(rethrowMetaError);
  return listed.length > 0 ? listed : [storedBusiness(connection)];
}

async function resolveBusiness(
  graph: Graph,
  connection: StoredBusiness,
  businessId: string,
): Promise<MetaBusinessDto> {
  const stored = storedBusiness(connection);
  const candidates =
    stored.metaId === businessId
      ? [stored]
      : await loadBusinesses(graph, connection);
  const business = candidates.find(({ metaId }) => metaId === businessId);
  if (!business) throw notFound();
  return business;
}

const assetKey = (asset: { kind: string; metaId: string }) =>
  `${asset.kind}:${asset.metaId}`;

const withAssetIds = (
  assets: BusinessAsset[],
  discovered: { id: string; kind: string; metaId: string }[],
) => {
  const idByKey = new Map(discovered.map((row) => [assetKey(row), row.id]));
  return assets.map((asset) => ({
    ...asset,
    assetId: idByKey.get(assetKey(asset)) ?? null,
  }));
};

export async function listBusinesses(
  env: Env,
  scope: Scope,
  connectionId: string,
): Promise<{ data: MetaBusinessDto[] }> {
  const connection = await findConnectionOrThrow(env.DB, scope, connectionId);
  const graph = await graphForStoredConnection(env.DB, env, scope, connection);
  return { data: await loadBusinesses(graph, connection) };
}

export async function businessAssets(
  env: Env,
  scope: Scope,
  connectionId: string,
  businessId: string,
): Promise<MetaBusinessAssetsDto> {
  const connection = await findConnectionOrThrow(env.DB, scope, connectionId);
  const graph = await graphForStoredConnection(env.DB, env, scope, connection);
  const business = await resolveBusiness(graph, connection, businessId);
  const [assets, discovered] = await Promise.all([
    fetchBusinessAssets(graph, business.metaId).catch(rethrowMetaError),
    selectConnectionAssets(env.DB, scope, connectionId),
  ]);
  return { business, assets: withAssetIds(assets, discovered) };
}
