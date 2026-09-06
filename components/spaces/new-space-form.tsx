"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { spaceSchema, type SpaceValues } from "@/lib/validation/space";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useCreateSpace } from "@/lib/hooks/use-spaces";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { SpaceOut } from "@/lib/api/types";

export function NewSpaceForm({
  onCreated,
}: {
  /** Called after a successful create. Defaults to navigating to the new space. */
  onCreated?: (space: SpaceOut) => void;
}) {
  const createSpace = useCreateSpace();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SpaceValues>({ ...LIVE_VALIDATION, resolver: zodResolver(spaceSchema) });

  async function onSubmit(values: SpaceValues) {
    setFormError(null);
    try {
      const space = await createSpace.mutateAsync({
        name: values.name,
        description: values.description || undefined,
      });
      onCreated?.(space);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not create space."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" autoFocus {...register("name")} />
        <FieldError message={errors.name?.message} />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Input id="description" {...register("description")} />
        <FieldError message={errors.description?.message} />
      </div>
      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Creating…" : "Create space"}
      </Button>
    </form>
  );
}
