import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  username: z.string().min(2, "Must be at least 2 characters"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Must be at least 8 characters"),
});
export type RegisterValues = z.infer<typeof registerSchema>;
