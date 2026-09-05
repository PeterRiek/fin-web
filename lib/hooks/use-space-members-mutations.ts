"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPerson } from "@/lib/api/endpoints/persons";
import {
  addSpacePerson,
  removeSpacePerson,
  removeSpaceUser,
  inviteSpaceUser,
  revokeSpaceInvite,
} from "@/lib/api/endpoints/spaces";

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
      // exact: true — otherwise this prefix-matches every per-person query
      // too (e.g. ["persons", id, "accounts"]), forcing them to refetch.
      queryClient.invalidateQueries({ queryKey: ["persons"], exact: true });
    },
  });
}

/** Links an already-existing Person to this space, without creating a new one. */
export function useLinkPersonToSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (personId: number) => addSpacePerson(spaceId, personId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "persons"] });
    },
  });
}

/** Unlinks a person from this space only — the Person row survives if linked elsewhere. */
export function useRemovePersonFromSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (personId: number) => removeSpacePerson(spaceId, personId),
    onSuccess: async (_data, personId) => {
      // Awaited so the member list's refetch (and the removed person's card
      // unmounting) finishes before their cache is dropped below — evicting
      // it while still mounted would force an immediate refetch that's now
      // guaranteed to 404 (they may just have become invisible server-side).
      await queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "members"] });
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "persons"] });
      // exact: true — otherwise this prefix-matches every per-person query
      // too (e.g. ["persons", id, "accounts"]), forcing them to refetch.
      queryClient.invalidateQueries({ queryKey: ["persons"], exact: true });
      queryClient.removeQueries({ queryKey: ["persons", personId] });
    },
  });
}

/** Self-leave or owner-removes-someone-else — the owner can never be removed this way. */
export function useRemoveUserFromSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => removeSpaceUser(spaceId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "members"] });
    },
  });
}

/** Owner-only on the API — the invited user shows up here as pending until they accept/decline. */
export function useInviteUserToSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => inviteSpaceUser(spaceId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "invites"] });
    },
  });
}

/** Owner-only on the API — cancels a not-yet-accepted invite. */
export function useRevokeSpaceInvite(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => revokeSpaceInvite(spaceId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId, "invites"] });
    },
  });
}
