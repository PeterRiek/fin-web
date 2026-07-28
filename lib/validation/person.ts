import { z } from "zod";

export const personSchema = z.object({
  name: z.string().min(1, "Name is required"),
});
export type PersonValues = z.infer<typeof personSchema>;
