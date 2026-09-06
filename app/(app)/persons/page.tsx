"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { usePersons } from "@/lib/hooks/use-persons";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function PersonsPage() {
  const { data: persons, isLoading, error } = usePersons();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold text-text">Persons</h1>

      {isLoading && <SkeletonRows count={4} />}
      {error && <p className="text-negative">Could not load persons.</p>}
      {persons && persons.length === 0 && (
        <EmptyState
          icon={Users}
          message="No persons yet. Add one from within a space's Members tab."
        />
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {persons?.map((person) => (
          <Link
            key={person.id}
            href={`/persons/${person.id}`}
            className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-4 transition-colors hover:border-accent"
          >
            <Avatar name={person.name} size={32} />
            <span className="text-[15px] font-medium text-text">
              {person.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
