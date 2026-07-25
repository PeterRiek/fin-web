"use client";

import { useParams } from "next/navigation";
import { useSpace } from "@/lib/hooks/use-spaces";
import { SpaceTopbar } from "@/components/spaces/space-topbar";

export default function SpaceLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data: space } = useSpace(spaceId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SpaceTopbar spaceId={spaceId} spaceName={space?.name ?? "…"} />
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {modal}
    </div>
  );
}
