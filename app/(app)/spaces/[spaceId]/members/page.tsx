"use client";

import { useParams } from "next/navigation";
import { useSpaceMembers } from "@/lib/hooks/use-spaces";
import { AddPersonForm } from "@/components/spaces/add-person-form";
import { PersonCardWithAccounts } from "@/components/spaces/person-card-with-accounts";
import { UserCard } from "@/components/spaces/user-card";

export default function SpaceMembersPage() {
  const params = useParams<{ spaceId: string }>();
  const spaceId = Number(params.spaceId);
  const { data, isLoading, error } = useSpaceMembers(spaceId);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      {isLoading && <p className="text-secondary">Loading…</p>}
      {error && <p className="text-negative">Could not load members.</p>}

      {data && (
        <>
          <section className="mb-8">
            <h2 className="mb-3 text-base font-semibold text-text">Persons</h2>
            <AddPersonForm spaceId={spaceId} />
            <div className="flex flex-col gap-2">
              {data.persons.length === 0 && (
                <p className="text-secondary">No persons linked yet.</p>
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
            <div className="flex flex-col gap-2">
              {data.users.length === 0 && (
                <p className="text-secondary">No users yet.</p>
              )}
              {data.users.map((user) => (
                <UserCard key={user.id} spaceId={spaceId} user={user} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
