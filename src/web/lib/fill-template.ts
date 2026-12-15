const PLACEHOLDER = /\{(\w+)\}/g;

export const fillText = (
  template: string,
  values: Record<string, string | number>,
) => template.replace(PLACEHOLDER, (_, key: string) => String(values[key]));

export const canFillText = (
  template: string,
  values: Record<string, string | number>,
) =>
  [...template.matchAll(PLACEHOLDER)].every(([, key]) =>
    Object.hasOwn(values, key!),
  );
