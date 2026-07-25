"use client";

import { useParams } from "next/navigation";
import { useSpaceMembers } from "@/lib/hooks/use-spaces";
import { Avatar } from "@/components/ui/avatar";
import { AddPersonForm } from "@/components/spaces/add-person-form";
import { PersonCardWithAccounts } from "@/components/spaces/person-card-with-accounts";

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
                <PersonCardWithAccounts key={person.id} person={person} />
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
                <div
                  key={user.id}
                  className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-3.5"
                >
                  <Avatar name={user.username} size={32} />
                  <div className="flex flex-col">
                    <span className="text-[15px] font-medium text-text">
                      {user.username}
                    </span>
                    <span className="text-sm text-secondary">{user.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
