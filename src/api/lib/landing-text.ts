export interface LandingText {
  title: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  price: string | null;
  bodyText: string;
}

const MAX_BODY_TEXT_CHARS = 6000;
const NON_VISIBLE_BLOCKS =
  /<(head|script|style|noscript|svg|template)\b[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->/gi;
const TAG = /<[^>]*>/g;
const META_TAG = /<meta\b[^>]*>/gi;
const ATTRIBUTE = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
const TITLE_TAG = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

const decodeEntities = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const isHex = entity[1]?.toLowerCase() === "x";
      const code = Number.parseInt(
        entity.slice(isHex ? 2 : 1),
        isHex ? 16 : 10,
      );
      return Number.isInteger(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });

const collapseWhitespace = (text: string) => text.replace(/\s+/g, " ").trim();

const cleanText = (text: string) =>
  collapseWhitespace(decodeEntities(text)) || null;

const metaTags = (html: string) =>
  Array.from(html.matchAll(META_TAG), ([tag]) => {
    const attributes = new Map<string, string>();
    for (const [, name, double, single, bare] of tag.matchAll(ATTRIBUTE)) {
      attributes.set(name!.toLowerCase(), double ?? single ?? bare ?? "");
    }
    return attributes;
  });

const metaContents = (html: string) => {
  const contents = new Map<string, string>();
  for (const attributes of metaTags(html)) {
    const key = (
      attributes.get("property") ?? attributes.get("name")
    )?.toLowerCase();
    const content = cleanText(attributes.get("content") ?? "");
    if (key && content && !contents.has(key)) contents.set(key, content);
  }
  return contents;
};

const firstOf = (contents: Map<string, string>, keys: string[]) =>
  keys.map((key) => contents.get(key)).find((value) => value !== undefined) ??
  null;

const priceOf = (contents: Map<string, string>) => {
  const amount = firstOf(contents, [
    "product:price:amount",
    "og:price:amount",
    "product:price",
    "og:price",
  ]);
  if (!amount) return null;
  const currency = firstOf(contents, [
    "product:price:currency",
    "og:price:currency",
  ]);
  return currency ? `${amount} ${currency}` : amount;
};

const visibleText = (html: string) => {
  const text = html.replace(NON_VISIBLE_BLOCKS, " ").replace(TAG, " ");
  return collapseWhitespace(decodeEntities(text)).slice(0, MAX_BODY_TEXT_CHARS);
};

export function extractLandingText(html: string): LandingText {
  const contents = metaContents(html);
  return {
    title: cleanText(TITLE_TAG.exec(html)?.[1] ?? ""),
    metaDescription: contents.get("description") ?? null,
    ogTitle: contents.get("og:title") ?? null,
    ogDescription: contents.get("og:description") ?? null,
    price: priceOf(contents),
    bodyText: visibleText(html),
  };
}
