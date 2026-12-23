import type { PageContentDto } from "../../../shared/schemas/meta-connections";
import type { Env } from "../../env";
import {
  fetchPagePosts,
  fetchPageProfile,
} from "../../integrations/meta/page-content";
import { notFound } from "../../lib/errors";
import { findPageAsset } from "../../repositories/meta-assets";
import type { Scope } from "../../repositories/scope";
import { graphForPageToken, graphForStoredConnection } from "./connection";
import { rethrowMetaError } from "./meta-error";

export async function pageContent(
  env: Env,
  scope: Scope,
  assetId: string,
): Promise<PageContentDto> {
  const row = await findPageAsset(env.DB, scope, assetId);
  if (!row) throw notFound();
  const graph = await graphForStoredConnection(
    env.DB,
    env,
    scope,
    row.connection,
  );
  const { page, pageToken } = await fetchPageProfile(
    graph,
    row.asset.metaId,
  ).catch(rethrowMetaError);
  const pageGraph = graphForPageToken(env, scope, row.connection.id, pageToken);
  const posts = await fetchPagePosts(pageGraph, page.metaId).catch(
    rethrowMetaError,
  );
  return { page, posts };
}
