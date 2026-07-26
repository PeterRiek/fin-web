"use client";

import { useParams } from "next/navigation";
import { usePersonSummary } from "@/lib/hooks/use-persons";
import { PersonTopbar } from "@/components/persons/person-topbar";

export default function PersonLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const params = useParams<{ personId: string }>();
  const personId = Number(params.personId);
  const { data: summary } = usePersonSummary(personId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PersonTopbar personId={personId} personName={summary?.name ?? "…"} />
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {modal}
    </div>
  );
}
