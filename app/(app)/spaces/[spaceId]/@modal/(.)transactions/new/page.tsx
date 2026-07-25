"use client";

import { useParams, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { NewTransactionForm } from "@/components/transactions/new-transaction-form";

export default function NewTransactionModal() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const router = useRouter();

  return (
    <Modal title="New transaction">
      <NewTransactionForm spaceId={spaceId} onDone={() => router.back()} />
    </Modal>
  );
}
