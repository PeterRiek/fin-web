"use client";

import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { NewSpaceForm } from "@/components/spaces/new-space-form";

export default function NewSpaceModal() {
  const router = useRouter();

  return (
    <Modal title="New space">
      <NewSpaceForm onCreated={(space) => router.push(`/spaces/${space.id}`)} />
    </Modal>
  );
}
