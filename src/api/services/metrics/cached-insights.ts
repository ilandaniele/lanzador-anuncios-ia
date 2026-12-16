import {
  type CachedInsights,
  type InsightsCacheKey,
  readCachedInsights,
} from "../../repositories/insights-cache";
import type { Env } from "../../env";
import type { Scope } from "../../repositories/scope";
import { errorCode, refreshInsights } from "../insights/refresh";
import type { AccountInsights } from "./aggregate";
import type { MetricsAccount } from "./accounts";

export interface CachedSet {
  entries: ReadonlyMap<string, CachedInsights>;
  errors: ReadonlyMap<string, string>;
}

const entryId = ({ adAccountAssetId, level, rangeKey }: InsightsCacheKey) =>
  `${adAccountAssetId}|${level}|${rangeKey}`;

const unique = <Item>(items: Item[]) => [...new Set(items)];

export async function loadCached(
  env: Env,
  scope: Scope,
  keys: InsightsCacheKey[],
  at: number,
): Promise<CachedSet> {
  if (keys.length === 0) return { entries: new Map(), errors: new Map() };
  const read = async () =>
    new Map(
      (
        await readCachedInsights(
          env.DB,
          scope,
          {
            adAccountAssetIds: unique(keys.map((key) => key.adAccountAssetId)),
            levels: unique(keys.map((key) => key.level)),
            rangeKeys: unique(keys.map((key) => key.rangeKey)),
          },
          at,
        )
      ).map((entry) => [entryId(entry), entry]),
    );
  const found = await read();
  const pending = keys.filter(
    (key) => found.get(entryId(key))?.stale !== false,
  );
  const errors = new Map<string, string>();
  if (pending.length === 0) return { entries: found, errors };
  await Promise.all(
    pending.map((key) =>
      refreshInsights(env, scope, key, at).catch((error: unknown) => {
        errors.set(entryId(key), errorCode(error));
      }),
    ),
  );
  return { entries: await read(), errors };
}

export const cachedEntry = (cached: CachedSet, key: InsightsCacheKey) =>
  cached.entries.get(entryId(key));

export const refreshErrors = (cached: CachedSet, keys: InsightsCacheKey[]) =>
  keys.flatMap((key) => cached.errors.get(entryId(key)) ?? []);

export const toAccountInsights = (
  account: MetricsAccount,
  entry: CachedInsights | undefined,
): AccountInsights[] =>
  entry
    ? [
        {
          adAccountId: account.id,
          currency: account.currency,
          rows: entry.rows,
        },
      ]
    : [];
