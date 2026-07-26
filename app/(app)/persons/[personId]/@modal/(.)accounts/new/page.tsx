"use client";

import { useParams, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { NewAccountForm } from "@/components/persons/new-account-form";

export default function NewAccountModal() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const router = useRouter();

  return (
    <Modal title="New account">
      <NewAccountForm personId={personId} onCreated={() => router.back()} />
    </Modal>
  );
}
