import type { PartialLaunchDraft } from "../../../shared/schemas/launch";

export type StepProps = {
  workspaceId: string;
  draft: PartialLaunchDraft;
  update: (changes: PartialLaunchDraft) => void;
  saveNow?: () => Promise<void>;
  setBlockReason: (reason: string | null) => void;
};
