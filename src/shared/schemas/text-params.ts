import { z } from "zod";

export const textParamsSchema = z.record(
  z.string(),
  z.union([z.string(), z.number()]),
);
export type TextParams = z.infer<typeof textParamsSchema>;
