import { z } from "zod";
import type { MetaBusinessDto } from "../../../shared/schemas/meta-connections";
import type { Graph } from "./client";
import { MetaError } from "./errors";
import { fetchEdge } from "./read";

const FIELDS = "id,name";

const BUSINESS_ASSET_EDGES = [
  { edge: "owned_ad_accounts", kind: "ad_account" },
  { edge: "client_ad_accounts", kind: "ad_account" },
  { edge: "owned_pages", kind: "page" },
  { edge: "client_pages", kind: "page" },
] as const;

const objectSchema = z.object({ id: z.string(), name: z.string() });

export interface BusinessAsset {
  kind: (typeof BUSINESS_ASSET_EDGES)[number]["kind"];
  metaId: string;
  name: string;
}

export async function fetchBusinesses(
  graph: Graph,
): Promise<MetaBusinessDto[]> {
  const businesses = await fetchEdge(
    graph,
    "me/businesses",
    FIELDS,
    objectSchema,
  );
  return businesses.map(({ id, name }) => ({ metaId: id, name }));
}

const isPermissionError = (error: unknown) =>
  error instanceof MetaError && error.kind === "permission";

async function fetchBusinessEdge(
  graph: Graph,
  businessId: string,
  { edge, kind }: (typeof BUSINESS_ASSET_EDGES)[number],
): Promise<BusinessAsset[]> {
  const objects = await fetchEdge(
    graph,
    `${businessId}/${edge}`,
    FIELDS,
    objectSchema,
  );
  return objects.map(({ id, name }) => ({ kind, metaId: id, name }));
}

function uniqueAssets(assets: BusinessAsset[]): BusinessAsset[] {
  const byKey = new Map(
    assets.map((asset) => [`${asset.kind}:${asset.metaId}`, asset]),
  );
  return [...byKey.values()];
}

function errorToThrow(failures: unknown[], edgeCount: number): unknown {
  const fatal = failures.find((reason) => !isPermissionError(reason));
  return fatal ?? (failures.length === edgeCount ? failures[0] : undefined);
}

export async function fetchBusinessAssets(
  graph: Graph,
  businessId: string,
): Promise<BusinessAsset[]> {
  const results = await Promise.allSettled(
    BUSINESS_ASSET_EDGES.map((edge) =>
      fetchBusinessEdge(graph, businessId, edge),
    ),
  );
  const failures = results.flatMap((result) =>
    result.status === "rejected" ? [result.reason as unknown] : [],
  );
  const error = errorToThrow(failures, results.length);
  if (error) throw error;
  return uniqueAssets(
    results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : [],
    ),
  );
}
