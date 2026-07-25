"use client";

import { useQuery } from "@tanstack/react-query";
import { getTransaction } from "@/lib/api/endpoints/transactions";

export function useTransaction(transactionId: number | null | undefined) {
  return useQuery({
    queryKey: ["transactions", transactionId],
    queryFn: () => getTransaction(transactionId as number),
    enabled: transactionId != null,
  });
}
