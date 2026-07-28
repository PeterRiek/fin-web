"use client";

import { useParams, useRouter } from "next/navigation";
import { EditPersonForm } from "@/components/persons/edit-person-form";
import { usePersonSummary } from "@/lib/hooks/use-persons";

export default function EditPersonPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const router = useRouter();
  const { data: summary } = usePersonSummary(personId);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-text">Edit person</h1>
      {summary && (
        <EditPersonForm
          person={{ id: personId, name: summary.name }}
          onSaved={() => router.push(`/persons/${personId}`)}
          onDeleted={() => router.push("/persons")}
        />
      )}
    </div>
  );
}
