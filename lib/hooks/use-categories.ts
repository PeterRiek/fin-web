"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listCategories, createCategory } from "@/lib/api/endpoints/categories";

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: listCategories });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
