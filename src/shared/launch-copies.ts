import type { LaunchDraft } from "./schemas/launch";

type DraftCopies = Pick<LaunchDraft, "copy" | "extraCopies">;

export const copyForPosition = (
  { copy, extraCopies = [] }: DraftCopies,
  position: number,
) => {
  const copies = [copy, ...extraCopies];
  return copies[position % copies.length] ?? copy;
};
