import type { LucideIcon } from "lucide-react";

export function StatBox({
  value,
  label,
  icon: Icon,
}: {
  value: string | number;
  label: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="rounded-md border border-secondary/40 bg-background px-4 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xl font-semibold leading-tight text-text">{value}</p>
        {Icon && <Icon size={18} className="shrink-0 text-secondary/50" />}
      </div>
      <p className="text-sm text-secondary">{label}</p>
    </div>
  );
}
