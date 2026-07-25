"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPerson } from "@/lib/api/endpoints/persons";
import { addSpacePerson } from "@/lib/api/endpoints/spaces";

/** Create-then-link in one step, per DESIGN.md — a bare Person is invisible until linked. */
export function useAddPersonToSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const person = await createPerson({ name });
      await addSpacePerson(spaceId, person.id);
      return person;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "persons"] });
      queryClient.invalidateQueries({ queryKey: ["persons"] });
    },
  });
}
