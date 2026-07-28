import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  message,
}: {
  icon: LucideIcon;
  message: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-8 text-center text-secondary">
      <Icon size={28} className="text-secondary/60" />
      <p>{message}</p>
    </div>
  );
}
