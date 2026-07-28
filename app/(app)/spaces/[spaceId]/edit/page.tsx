"use client";

import { useParams, useRouter } from "next/navigation";
import { EditSpaceForm } from "@/components/spaces/edit-space-form";
import { useSpace } from "@/lib/hooks/use-spaces";

export default function EditSpacePage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const router = useRouter();
  const { data: space } = useSpace(spaceId);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold text-text">Edit space</h1>
      {space && (
        <EditSpaceForm
          space={space}
          onSaved={() => router.push(`/spaces/${spaceId}`)}
          onDeleted={() => router.push("/spaces")}
        />
      )}
    </div>
  );
}
