"use client";

import Link from "next/link";
import { Plus, LayoutGrid } from "lucide-react";
import { useSpaces } from "@/lib/hooks/use-spaces";
import { SpaceCard } from "@/components/spaces/space-card";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";

export default function SpacesPage() {
  const { data: spaces, isLoading, error } = useSpaces();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <div className="pt-6">
        <h1 className="mb-6 text-2xl font-semibold text-text">Spaces</h1>

        {isLoading && <SkeletonRows count={4} avatar={false} />}
        {error && <p className="text-negative">Could not load spaces.</p>}

        {spaces && spaces.length === 0 && (
          <EmptyState
            icon={LayoutGrid}
            message="No spaces yet. Create one to start tracking expenses."
          />
        )}

        <div className="grid grid-cols-1 gap-3 pb-6 sm:grid-cols-2">
          {spaces?.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-center py-3">
        <Link href="/spaces/new" className={buttonClasses("primary")}>
          <Plus size={18} /> New space
        </Link>
      </div>
    </div>
  );
}
