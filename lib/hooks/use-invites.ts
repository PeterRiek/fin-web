"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMyInvites, acceptInvite, declineInvite } from "@/lib/api/endpoints/invites";

export function useMyInvites() {
  return useQuery({ queryKey: ["invites"], queryFn: getMyInvites });
}

/** Accepting also creates the membership, so the new space needs to show up in the space list. */
export function useAcceptInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (spaceId: number) => acceptInvite(spaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invites"] });
      queryClient.invalidateQueries({ queryKey: ["spaces"], exact: true });
    },
  });
}

export function useDeclineInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (spaceId: number) => declineInvite(spaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invites"] });
    },
  });
}
