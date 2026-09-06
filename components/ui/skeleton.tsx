import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-secondary/30", className)} />;
}

/** N pulsing rows shaped like this app's list rows (BalanceRow, TransactionCard, AccountRow, …). */
export function SkeletonRows({
  count = 3,
  avatar = true,
}: {
  count?: number;
  /** Set false for rows whose real content has no leading avatar (e.g. SpaceCard). */
  avatar?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-3.5"
        >
          {avatar && <Skeleton className="size-8 shrink-0 rounded-pill" />}
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Matches StatBox's grid of two value/label boxes. */
export function SkeletonStatBoxes() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="rounded-md border border-secondary/40 bg-background px-4 py-2.5">
          <Skeleton className="h-6 w-12" />
          <Skeleton className="mt-2 h-3 w-16" />
        </div>
      ))}
    </div>
  );
}
