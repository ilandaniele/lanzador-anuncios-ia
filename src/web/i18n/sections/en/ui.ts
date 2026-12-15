import type { uiText } from "../ui";
import type { Translated } from "../../shape";

export const uiTextEn: Translated<typeof uiText> = {
  grade: {
    ok: "Scale",
    watch: "Watch",
    warn: "Pause soon",
    severe: "Pause now",
  },
};
