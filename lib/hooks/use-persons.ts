"use client";

import { useQuery } from "@tanstack/react-query";
import {
  listPersons,
  getPersonSummary,
  getPersonAccounts,
  getPersonTransactions,
} from "@/lib/api/endpoints/persons";
import { getSpaceBalances } from "@/lib/api/endpoints/spaces";
import { useSpaces } from "./use-spaces";

export function usePersons() {
  return useQuery({ queryKey: ["persons"], queryFn: listPersons });
}

export function usePersonSummary(personId: number) {
  return useQuery({
    queryKey: ["persons", personId, "summary"],
    queryFn: () => getPersonSummary(personId),
    enabled: Number.isFinite(personId),
  });
}

export function usePersonAccounts(personId: number | null) {
  return useQuery({
    queryKey: ["persons", personId, "accounts"],
    queryFn: () => getPersonAccounts(personId as number),
    enabled: personId != null,
  });
}

export function usePersonTransactions(personId: number) {
  return useQuery({
    queryKey: ["persons", personId, "transactions"],
    queryFn: () => getPersonTransactions(personId),
    enabled: Number.isFinite(personId),
  });
}

export type PersonSpaceBalance = {
  spaceId: number;
  spaceName: string;
  netBalance: number;
};

/**
 * There's no API endpoint for a person's balance broken down across spaces —
 * only a single net_balance total (/persons/{id}/summary) and per-space
 * breakdowns (/spaces/{id}/balances). Reconstructed here by checking this
 * person's entry in the balances of every space *I* belong to, which lines
 * up with the API's own permission model (scoped to spaces you share with
 * them).
 */
export function usePersonSpaceBalances(personId: number) {
  const { data: spaces } = useSpaces();
  return useQuery({
    queryKey: ["persons", personId, "space-balances"],
    queryFn: async (): Promise<PersonSpaceBalance[]> => {
      const perSpace = await Promise.all(
        (spaces ?? []).map(async (space) => {
          const balances = await getSpaceBalances(space.id);
          const mine = balances.find((b) => b.person_id === personId);
          return mine
            ? { spaceId: space.id, spaceName: space.name, netBalance: mine.net_balance }
            : null;
        })
      );
      return perSpace.filter((row): row is PersonSpaceBalance => row !== null);
    },
    enabled: Number.isFinite(personId) && !!spaces,
  });
}
