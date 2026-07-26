"use client";

import { X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useRemoveUserFromSpace } from "@/lib/hooks/use-space-members-mutations";
import { ApiError } from "@/lib/api/errors";
import type { UserOut } from "@/lib/api/types";

export function UserCard({ spaceId, user }: { spaceId: number; user: UserOut }) {
  const removeUser = useRemoveUserFromSpace(spaceId);

  async function handleRemove() {
    if (!confirm(`Remove ${user.username} from this space?`)) return;
    try {
      await removeUser.mutateAsync(user.id);
    } catch (err) {
      // The owner can never be removed this way — the API 403s, which shows up here.
      alert(err instanceof ApiError ? err.message : "Could not remove user.");
    }
  }

  return (
    <div className="flex items-center justify-between rounded-md border border-secondary/40 bg-background p-3.5">
      <div className="flex items-center gap-3">
        <Avatar name={user.username} size={32} />
        <div className="flex flex-col">
          <span className="text-[15px] font-medium text-text">{user.username}</span>
          <span className="text-sm text-secondary">{user.email}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={handleRemove}
        disabled={removeUser.isPending}
        className="rounded-sm p-1.5 text-text/50 hover:bg-negative/10 hover:text-negative"
        aria-label={`Remove ${user.username} from space`}
      >
        <X size={16} />
      </button>
    </div>
  );
}
