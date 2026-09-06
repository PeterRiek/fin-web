"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useAuth } from "@/lib/auth/auth-context";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ ...LIVE_VALIDATION, resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await login(values.username, values.password);
      router.replace("/spaces");
    } catch (err) {
      // 401 here means bad credentials, not an expired session — the backend's
      // exact wording isn't guaranteed, so this is worded explicitly rather
      // than relying on err.message.
      if (err instanceof ApiError && err.status === 401) {
        setFormError("Incorrect username or password.");
      } else {
        setFormError(err instanceof ApiError ? err.message : "Could not log in.");
      }
    }
  }

  return (
    <div className="rounded-md border border-secondary/60 bg-background p-6">
      <h1 className="mb-6 text-xl font-semibold text-text">Log in</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            autoComplete="username"
            {...register("username")}
          />
          <FieldError message={errors.username?.message} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        {formError && (
          <p
            role="alert"
            className="rounded-sm border border-negative/40 bg-negative/10 px-3 py-2 text-sm text-negative"
          >
            {formError}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-secondary">
        No account?{" "}
        <Link href="/register" className="text-accent hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
