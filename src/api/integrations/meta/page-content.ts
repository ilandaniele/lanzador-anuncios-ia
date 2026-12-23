import { z } from "zod";
import type { PageContentDto } from "../../../shared/schemas/meta-connections";
import { parseSafeUrl } from "../../lib/safe-url";
import type { Graph } from "./client";
import { MetaError } from "./errors";
import { edgeSchema, parse } from "./read";
import { parseThumbnailUrl } from "./thumbnail";

const PAGE_FIELDS = "id,name,picture{url},followers_count,access_token";
const POST_FIELDS = "id,message,created_time,permalink_url,full_picture";
const POSTS_LIMIT = 12;
const PERMALINK_HOST = "facebook.com";
const OFFSET_WITHOUT_COLON = /([+-]\d{2})(\d{2})$/;

const withColonOffset = (value: unknown) =>
  typeof value === "string"
    ? value.replace(OFFSET_WITHOUT_COLON, "$1:$2")
    : value;

const createdTimeSchema = z
  .preprocess(withColonOffset, z.iso.datetime({ offset: true }))
  .transform((value) => new Date(value).toISOString());

const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  picture: z.object({ data: z.object({ url: z.string() }) }).optional(),
  followers_count: z.int().optional(),
  access_token: z.string().min(1).optional(),
});

const postSchema = z.object({
  id: z.string(),
  message: z.string().optional(),
  created_time: createdTimeSchema,
  permalink_url: z.string().optional(),
  full_picture: z.string().optional(),
});

type Post = z.infer<typeof postSchema>;

export interface PageProfile {
  page: PageContentDto["page"];
  pageToken: string;
}

const missingPageToken = () =>
  new MetaError({
    kind: "permission",
    code: 10,
    message: "Page access token unavailable",
  });

function pictureUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    return parseThumbnailUrl(raw).href;
  } catch {
    return null;
  }
}

function permalinkUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const result = parseSafeUrl(raw);
  if ("rejection" in result) return null;
  const { hostname, href } = result.url;
  const trusted =
    hostname === PERMALINK_HOST || hostname.endsWith(`.${PERMALINK_HOST}`);
  return trusted ? href : null;
}

const toPostDto = (post: Post): PageContentDto["posts"][number] => ({
  id: post.id,
  message: post.message ?? null,
  createdTime: post.created_time,
  permalinkUrl: permalinkUrl(post.permalink_url),
  pictureUrl: pictureUrl(post.full_picture),
});

export async function fetchPageProfile(
  graph: Graph,
  pageId: string,
): Promise<PageProfile> {
  const profile = parse(
    profileSchema,
    await graph.get<unknown>(pageId, { fields: PAGE_FIELDS }),
  );
  if (!profile.access_token) throw missingPageToken();
  return {
    pageToken: profile.access_token,
    page: {
      metaId: profile.id,
      name: profile.name,
      pictureUrl: pictureUrl(profile.picture?.data.url),
      followersCount: profile.followers_count ?? null,
    },
  };
}

export async function fetchPagePosts(
  pageGraph: Graph,
  pageId: string,
): Promise<PageContentDto["posts"]> {
  const { data } = parse(
    edgeSchema(postSchema),
    await pageGraph.get<unknown>(`${pageId}/posts`, {
      fields: POST_FIELDS,
      limit: POSTS_LIMIT,
    }),
  );
  return data.map(toPostDto);
}
