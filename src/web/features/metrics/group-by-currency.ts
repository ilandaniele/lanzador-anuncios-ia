export function groupByCurrency<Item extends { currency: string }>(
  items: readonly Item[],
): [string, Item[]][] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    groups.set(item.currency, [...(groups.get(item.currency) ?? []), item]);
  }
  return [...groups].sort(([left], [right]) => left.localeCompare(right));
}
