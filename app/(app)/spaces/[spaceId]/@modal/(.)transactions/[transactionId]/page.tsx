"use client";

import { useParams } from "next/navigation";
import { TransactionDetailModal } from "@/components/transactions/transaction-detail-modal";

export default function TransactionDetailInterceptedModal() {
  const params = useParams<{ spaceId: string; transactionId: string }>();
  return (
    <TransactionDetailModal
      spaceId={Number(params.spaceId)}
      transactionId={Number(params.transactionId)}
    />
  );
}
