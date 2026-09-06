"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { personSchema, type PersonValues } from "@/lib/validation/person";
import { LIVE_VALIDATION } from "@/lib/validation/form-mode";
import { useUpdatePerson, useDeletePerson } from "@/lib/hooks/use-persons";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { PersonOut } from "@/lib/api/types";

export function EditPersonForm({
  person,
  onSaved,
  onDeleted,
}: {
  person: { id: number; name: string };
  onSaved?: (person: PersonOut) => void;
  onDeleted?: () => void;
}) {
  const updatePerson = useUpdatePerson(person.id);
  const deletePerson = useDeletePerson();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonValues>({
    ...LIVE_VALIDATION,
    resolver: zodResolver(personSchema),
    defaultValues: { name: person.name },
  });

  async function onSubmit(values: PersonValues) {
    setFormError(null);
    try {
      const updated = await updatePerson.mutateAsync({ name: values.name });
      onSaved?.(updated);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not save person."
      );
    }
  }

  async function handleDelete() {
    setFormError(null);
    if (!confirm(`Delete "${person.name}"? This can't be undone.`)) return;
    try {
      await deletePerson.mutateAsync(person.id);
      onDeleted?.();
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Could not delete person."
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
      {formError && <p className="text-sm text-negative">{formError}</p>}
      <Button type="submit" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deletePerson.isPending}
        className="flex items-center justify-center gap-1.5 rounded-sm border border-negative/40 py-2.5 text-sm font-medium text-negative transition-colors hover:bg-negative/10 disabled:pointer-events-none disabled:opacity-50"
      >
        <Trash2 size={16} />
        {deletePerson.isPending ? "Deleting…" : "Delete person"}
      </button>
    </form>
  );
}
