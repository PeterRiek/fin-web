"use client";

import { useParams, useRouter } from "next/navigation";
import { NewTransactionForm } from "@/components/transactions/new-transaction-form";

export default function NewTransactionPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-text">New transaction</h1>
      <NewTransactionForm
        spaceId={spaceId}
        onDone={() => router.push(`/spaces/${spaceId}/transactions`)}
      />
    </div>
  );
}
