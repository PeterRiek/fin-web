"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listSpaces,
  createSpace,
  getSpace,
  updateSpace,
  deleteSpace,
  getSpaceOverview,
  getSpaceBalances,
  getSpacePersonSettlement,
  getSpaceTransactions,
  getSpaceUsers,
  getSpacePersons,
  getSpaceInvites,
  type SpaceCreate,
} from "@/lib/api/endpoints/spaces";

export function useSpaces() {
  return useQuery({ queryKey: ["spaces"], queryFn: listSpaces });
}

export function useSpace(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId],
    queryFn: () => getSpace(spaceId),
    enabled: Number.isFinite(spaceId),
  });
}

export function useSpaceOverview(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "overview"],
    queryFn: () => getSpaceOverview(spaceId),
    enabled: Number.isFinite(spaceId),
  });
}

export function useSpaceBalances(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "balances"],
    queryFn: () => getSpaceBalances(spaceId),
    enabled: Number.isFinite(spaceId),
  });
}

export function useSpacePersonSettlement(spaceId: number, personId: number | null) {
  return useQuery({
    queryKey: ["spaces", spaceId, "persons", personId, "settlement"],
    queryFn: () => getSpacePersonSettlement(spaceId, personId as number),
    enabled: Number.isFinite(spaceId) && personId !== null,
  });
}

export function useSpaceTransactions(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "transactions"],
    queryFn: () => getSpaceTransactions(spaceId),
    enabled: Number.isFinite(spaceId),
  });
}

export function useSpacePersons(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "persons"],
    queryFn: () => getSpacePersons(spaceId),
    enabled: Number.isFinite(spaceId),
  });
}

export function useSpaceMembers(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "members"],
    queryFn: async () => {
      const [users, persons] = await Promise.all([
        getSpaceUsers(spaceId),
        getSpacePersons(spaceId),
      ]);
      return { users, persons };
    },
    enabled: Number.isFinite(spaceId),
  });
}

/**
 * Owner-only on the API (403 for other members) — pending invites are only
 * ever shown to the owner in the Users section, so a non-owner viewer just
 * sees no pending-invites list rather than an error.
 */
export function useSpaceInvites(spaceId: number) {
  return useQuery({
    queryKey: ["spaces", spaceId, "invites"],
    queryFn: () => getSpaceInvites(spaceId),
    enabled: Number.isFinite(spaceId),
    retry: false,
  });
}

export function useCreateSpace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SpaceCreate) => createSpace(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });
}

export function useUpdateSpace(spaceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SpaceCreate) => updateSpace(spaceId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
      queryClient.invalidateQueries({ queryKey: ["spaces", spaceId] });
    },
  });
}

/**
 * Owner-only per FRONTEND_GUIDE.md — the API 403s otherwise.
 * exact: true — otherwise this prefix-matches every ["spaces", id, ...] query
 * for the space being deleted, forcing an immediate refetch (still mounted
 * behind the confirm dialog) of a resource that's now guaranteed to 404.
 */
export function useDeleteSpace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (spaceId: number) => deleteSpace(spaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"], exact: true });
    },
  });
}
