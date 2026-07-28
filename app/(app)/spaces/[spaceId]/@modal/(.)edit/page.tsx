"use client";

import { useParams, useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { EditSpaceForm } from "@/components/spaces/edit-space-form";
import { useSpace } from "@/lib/hooks/use-spaces";

export default function EditSpaceModal() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const router = useRouter();
  const { data: space } = useSpace(spaceId);

  return (
    <Modal title="Edit space">
      {space && (
        <EditSpaceForm
          space={space}
          onSaved={() => router.back()}
          onDeleted={() => router.push("/spaces")}
        />
      )}
    </Modal>
  );
}
