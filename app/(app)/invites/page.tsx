"use client";

import { Mail } from "lucide-react";
import { useMyInvites } from "@/lib/hooks/use-invites";
import { InviteCard } from "@/components/spaces/invite-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function InvitesPage() {
  const { data: invites, isLoading, error } = useMyInvites();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold text-text">Invites</h1>

      {isLoading && <SkeletonRows count={2} avatar={false} />}
      {error && <p className="text-negative">Could not load invites.</p>}

      {invites && invites.length === 0 && (
        <EmptyState icon={Mail} message="No pending invites." />
      )}

      <div className="flex flex-col gap-3">
        {invites?.map((invite) => (
          <InviteCard key={invite.space_id} invite={invite} />
        ))}
      </div>
    </div>
  );
}
