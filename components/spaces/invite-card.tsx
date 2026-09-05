"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { useAcceptInvite, useDeclineInvite } from "@/lib/hooks/use-invites";
import { ApiError } from "@/lib/api/errors";
import type { SpaceInviteDetailOut } from "@/lib/api/types";

export function InviteCard({ invite }: { invite: SpaceInviteDetailOut }) {
  const acceptInvite = useAcceptInvite();
  const declineInvite = useDeclineInvite();
  const [error, setError] = useState<string | null>(null);
  const pending = acceptInvite.isPending || declineInvite.isPending;

  async function handleAccept() {
    setError(null);
    try {
      await acceptInvite.mutateAsync(invite.space_id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not accept invite.");
    }
  }

  async function handleDecline() {
    setError(null);
    try {
      await declineInvite.mutateAsync(invite.space_id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not decline invite.");
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border border-secondary/40 bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-base font-semibold text-text">{invite.space_name}</span>
          <span className="text-sm text-secondary">
            Invited by user #{invite.invited_by_user_id} ·{" "}
            {new Date(invite.created_at).toLocaleDateString("de-DE", {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDecline}
            disabled={pending}
            className={buttonClasses("secondary", "min-h-9 px-3")}
            aria-label={`Decline invite to ${invite.space_name}`}
          >
            <X size={16} />
          </button>
          <button
            type="button"
            onClick={handleAccept}
            disabled={pending}
            className={buttonClasses("primary", "min-h-9 px-3")}
            aria-label={`Accept invite to ${invite.space_name}`}
          >
            <Check size={16} />
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-negative">{error}</p>}
    </div>
  );
}
