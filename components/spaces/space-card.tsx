import Link from "next/link";
import type { SpaceSummaryOut } from "@/lib/api/types";

export function SpaceCard({ space }: { space: SpaceSummaryOut }) {
  return (
    <Link
      href={`/spaces/${space.id}`}
      className="flex flex-col gap-1 rounded-md border border-secondary/40 bg-background p-4 transition-colors hover:border-accent"
    >
      <h3 className="text-base font-semibold text-text">{space.name}</h3>
      {space.description && (
        <p className="line-clamp-2 text-sm text-text/70">
          {space.description}
        </p>
      )}
      <div className="mt-2 flex gap-3 text-sm text-secondary">
        <span>{space.member_count} members</span>
        <span>·</span>
        <span>{space.transaction_count} transactions</span>
      </div>
    </Link>
  );
}
