"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useSpaces } from "@/lib/hooks/use-spaces";
import { SpaceCard } from "@/components/spaces/space-card";
import { buttonClasses } from "@/components/ui/button";

export default function SpacesPage() {
  const { data: spaces, isLoading, error } = useSpaces();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Spaces</h1>
        <Link href="/spaces/new" className={buttonClasses("primary")}>
          <Plus size={18} /> New space
        </Link>
      </div>

      {isLoading && <p className="text-secondary">Loading…</p>}
      {error && <p className="text-negative">Could not load spaces.</p>}

      {spaces && spaces.length === 0 && (
        <p className="text-secondary">
          No spaces yet. Create one to start tracking expenses.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {spaces?.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </div>
    </div>
  );
}
