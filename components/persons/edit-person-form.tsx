"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personSchema, type PersonValues } from "@/lib/validation/person";
import { useUpdatePerson } from "@/lib/hooks/use-persons";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import type { PersonOut } from "@/lib/api/types";

export function EditPersonForm({
  person,
  onSaved,
}: {
  person: { id: number; name: string };
  onSaved?: (person: PersonOut) => void;
}) {
  const updatePerson = useUpdatePerson(person.id);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonValues>({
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
    </form>
  );
}
