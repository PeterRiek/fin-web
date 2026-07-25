import { z } from "zod";

export const spaceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});
export type SpaceValues = z.infer<typeof spaceSchema>;
