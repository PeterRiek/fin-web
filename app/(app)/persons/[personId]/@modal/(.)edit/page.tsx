"use client";

import { useParams, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { EditPersonForm } from "@/components/persons/edit-person-form";
import { usePersonSummary } from "@/lib/hooks/use-persons";

export default function EditPersonModal() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const router = useRouter();
  const { data: summary } = usePersonSummary(personId);

  return (
    <Modal title="Edit person">
      {summary && (
        <EditPersonForm
          person={{ id: personId, name: summary.name }}
          onSaved={() => router.back()}
          onDeleted={() => router.push("/persons")}
        />
      )}
    </Modal>
  );
}
