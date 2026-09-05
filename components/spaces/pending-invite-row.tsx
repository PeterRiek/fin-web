"use client";

import { X, Clock } from "lucide-react";
import { useRevokeSpaceInvite } from "@/lib/hooks/use-space-members-mutations";
import { ApiError } from "@/lib/api/errors";
import type { SpaceInviteOut } from "@/lib/api/types";

/** Shown only to the owner, alongside accepted members — no username lookup exists yet, so this is by user_id. */
export function PendingInviteRow({
  spaceId,
  invite,
}: {
  spaceId: number;
  invite: SpaceInviteOut;
}) {
  const revokeInvite = useRevokeSpaceInvite(spaceId);

  async function handleRevoke() {
    try {
      await revokeInvite.mutateAsync(invite.invited_user_id);
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Could not revoke invite.");
    }
  }

  return (
    <div className="flex items-center justify-between rounded-md border border-dashed border-secondary/60 bg-background p-3.5">
      <div className="flex items-center gap-3">
        <Clock size={18} className="text-secondary" />
        <span className="text-[15px] text-text/80">
          Invited user #{invite.invited_user_id} — pending
        </span>
      </div>
      <button
        type="button"
        onClick={handleRevoke}
        disabled={revokeInvite.isPending}
        className="rounded-sm p-1.5 text-text/50 hover:bg-negative/10 hover:text-negative"
        aria-label={`Revoke invite for user ${invite.invited_user_id}`}
      >
        <X size={16} />
      </button>
    </div>
  );
}
