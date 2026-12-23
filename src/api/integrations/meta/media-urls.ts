import { z } from "zod";
import type { Graph } from "./client";
import { parseThumbnailUrl } from "./thumbnail";
import { parse } from "./upload";

const videoPictureSchema = z.object({
  picture: z.string().url().optional(),
});

const imageUrlsSchema = z.object({
  data: z.array(
    z.object({ hash: z.string(), url: z.string().url().optional() }),
  ),
});

const isTrustedThumbnail = (url: string) => {
  try {
    parseThumbnailUrl(url);
    return true;
  } catch {
    return false;
  }
};

const definedUrls = (entries: [string, string | undefined][]) =>
  new Map(
    entries.filter(
      (entry): entry is [string, string] =>
        entry[1] !== undefined && isTrustedThumbnail(entry[1]),
    ),
  );

export async function readVideoPictures(
  graph: Graph,
  videoIds: readonly string[],
): Promise<Map<string, string>> {
  const results = await graph.batch<unknown>(
    videoIds.map((id) => ({
      method: "GET",
      path: id,
      query: { fields: "picture" },
    })),
  );
  const failures = results.flatMap((result) =>
    result.ok ? [] : [result.error],
  );
  if (failures[0] && failures.length === results.length) throw failures[0];
  return definedUrls(
    results.flatMap((result, index): [string, string | undefined][] =>
      result.ok
        ? [[videoIds[index]!, parse(videoPictureSchema, result.data).picture]]
        : [],
    ),
  );
}

export async function readImageUrls(
  graph: Graph,
  actId: string,
  hashes: readonly string[],
): Promise<Map<string, string>> {
  const reply = await graph.get<unknown>(`${actId}/adimages`, {
    hashes: JSON.stringify(hashes),
    fields: "hash,url",
  });
  return definedUrls(
    parse(imageUrlsSchema, reply).data.map(({ hash, url }) => [hash, url]),
  );
}
