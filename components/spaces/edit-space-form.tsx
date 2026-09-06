"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { spaceSchema, type SpaceValues } from "@/lib/validation/space";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useUpdateSpace, useDeleteSpace } from "@/lib/hooks/use-spaces";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { SpaceOut } from "@/lib/api/types";

export function EditSpaceForm({
  space,
  onSaved,
  onDeleted,
}: {
  space: SpaceOut;
  onSaved?: (space: SpaceOut) => void;
  onDeleted?: () => void;
}) {
  const updateSpace = useUpdateSpace(space.id);
  const deleteSpace = useDeleteSpace();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SpaceValues>({
    ...LIVE_VALIDATION,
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

  async function handleDelete() {
    setFormError(null);
    if (!confirm(`Delete "${space.name}"? This can't be undone.`)) return;
    try {
      await deleteSpace.mutateAsync(space.id);
      onDeleted?.();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not delete space."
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
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleteSpace.isPending}
        className="flex items-center justify-center gap-1.5 rounded-sm border border-negative/40 py-2.5 text-sm font-medium text-negative transition-colors hover:bg-negative/10 disabled:pointer-events-none disabled:opacity-50"
      >
        <Trash2 size={16} />
        {deleteSpace.isPending ? "Deleting…" : "Delete space"}
      </button>
    </form>
  );
}
