"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAccount,
  getAccountBalance,
  type AccountCreate,
} from "@/lib/api/endpoints/accounts";

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AccountCreate) => createAccount(body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["persons", variables.person_id, "accounts"],
      });
    },
  });
}

export function useAccountBalance(accountId: number) {
  return useQuery({
    queryKey: ["accounts", accountId, "balance"],
    queryFn: () => getAccountBalance(accountId),
    enabled: Number.isFinite(accountId),
  });
}
