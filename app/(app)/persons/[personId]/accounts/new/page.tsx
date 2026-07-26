"use client";

import { useParams, useRouter } from "next/navigation";
import { NewAccountForm } from "@/components/persons/new-account-form";

export default function NewAccountPage() {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-text">New account</h1>
      <NewAccountForm
        personId={personId}
        onCreated={() => router.push(`/persons/${personId}/accounts`)}
      />
    </div>
  );
}
