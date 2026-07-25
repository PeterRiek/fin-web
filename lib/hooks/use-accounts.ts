"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAccount, type AccountCreate } from "@/lib/api/endpoints/accounts";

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
