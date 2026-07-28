"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { spaceSchema, type SpaceValues } from "@/lib/validation/space";
import { useUpdateSpace } from "@/lib/hooks/use-spaces";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { SpaceOut } from "@/lib/api/types";

export function EditSpaceForm({
  space,
  onSaved,
}: {
  space: SpaceOut;
  onSaved?: (space: SpaceOut) => void;
}) {
  const updateSpace = useUpdateSpace(space.id);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SpaceValues>({
    resolver: zodResolver(spaceSchema),
    defaultValues: { name: space.name, description: space.description ?? "" },
  });

  async function onSubmit(values: SpaceValues) {
    setFormError(null);
    try {
      const updated = await updateSpace.mutateAsync({
        name: values.name,
        description: values.description || undefined,
      });
      onSaved?.(updated);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not save space."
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
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
