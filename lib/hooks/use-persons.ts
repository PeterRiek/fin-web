"use client";

import { useQuery } from "@tanstack/react-query";
import {
  listPersons,
  getPersonSummary,
  getPersonAccounts,
} from "@/lib/api/endpoints/persons";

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
