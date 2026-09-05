"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonClasses } from "@/components/ui/button";
import { useInviteUserToSpace } from "@/lib/hooks/use-space-members-mutations";
import { ApiError } from "@/lib/api/errors";

/** Owner-only, literal add-by-ID per the API's lack of a username/email lookup endpoint. */
export function InviteUserForm({ spaceId }: { spaceId: number }) {
  const [userId, setUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inviteUser = useInviteUserToSpace(spaceId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = Number(userId);
    if (!Number.isFinite(id) || id <= 0) return;
    setError(null);
    try {
      await inviteUser.mutateAsync(id);
      setUserId("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send invite.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      <div className="flex gap-2">
        <Input
          id="invite-user-id"
          type="number"
          min={1}
          value={userId}
          onChange={(e) => {
            setUserId(e.target.value);
            setError(null);
          }}
          placeholder="User ID"
          className="flex-1"
        />
        <button
          type="submit"
          disabled={inviteUser.isPending || !userId.trim()}
          className={buttonClasses("secondary")}
        >
          <UserPlus size={16} /> Invite
        </button>
      </div>
      {error && <p className="mt-1.5 text-sm text-negative">{error}</p>}
    </form>
  );
}
