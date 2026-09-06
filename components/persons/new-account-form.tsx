"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useCreateAccount } from "@/lib/hooks/use-accounts";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { AccountOut } from "@/lib/api/types";

type FormValues = { name: string };

export function NewAccountForm({
  personId,
  onCreated,
}: {
  personId: number;
  onCreated: (account: AccountOut) => void;
}) {
  const createAccount = useCreateAccount();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>(LIVE_VALIDATION);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const account = await createAccount.mutateAsync({
        name: values.name,
        person_id: personId,
      });
      onCreated(account);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not create account."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="account-name">Name</Label>
        <Input
          id="account-name"
          autoFocus
          placeholder="e.g. Cash, Joint card"
          {...register("name", { required: "Name is required" })}
        />
        <FieldError message={errors.name?.message} />
      </div>
      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}
