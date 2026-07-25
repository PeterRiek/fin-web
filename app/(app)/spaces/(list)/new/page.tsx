"use client";

import { useRouter } from "next/navigation";
import { NewSpaceForm } from "@/components/spaces/new-space-form";

export default function NewSpacePage() {
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-text">New space</h1>
      <NewSpaceForm onCreated={(space) => router.push(`/spaces/${space.id}`)} />
    </div>
  );
}
