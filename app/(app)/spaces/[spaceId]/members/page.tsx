"use client";

import { useParams } from "next/navigation";
import { Users, UserCog } from "lucide-react";
import { useSpaceMembers, useSpaceInvites } from "@/lib/hooks/use-spaces";
import { AddPersonForm } from "@/components/spaces/add-person-form";
import { PersonCardWithAccounts } from "@/components/spaces/person-card-with-accounts";
import { UserCard } from "@/components/spaces/user-card";
import { InviteUserForm } from "@/components/spaces/invite-user-form";
import { PendingInviteRow } from "@/components/spaces/pending-invite-row";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function SpaceMembersPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data, isLoading, error } = useSpaceMembers(spaceId);
  // 403s for non-owners — no pending-invites section shown to them, not an error.
  const { data: invites } = useSpaceInvites(spaceId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      {isLoading && <SkeletonRows count={4} />}
      {error && <p className="text-negative">Could not load members.</p>}

      {data && (
        <>
          <section className="mb-8">
            <h2 className="mb-3 text-base font-semibold text-text">Persons</h2>
            <AddPersonForm spaceId={spaceId} />
            <div className="flex flex-col gap-2">
              {data.persons.length === 0 && (
                <EmptyState icon={Users} message="No persons linked yet." />
              )}
              {data.persons.map((person) => (
                <PersonCardWithAccounts
                  key={person.id}
                  spaceId={spaceId}
                  person={person}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-base font-semibold text-text">Users</h2>
            <InviteUserForm spaceId={spaceId} />
            <div className="flex flex-col gap-2">
              {data.users.length === 0 && invites?.length === 0 && (
                <EmptyState icon={UserCog} message="No users yet." />
              )}
              {data.users.map((user) => (
                <UserCard key={user.id} spaceId={spaceId} user={user} />
              ))}
              {invites?.map((invite) => (
                <PendingInviteRow
                  key={invite.invited_user_id}
                  spaceId={spaceId}
                  invite={invite}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
