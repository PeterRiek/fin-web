import { CheckCircle2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { currency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

export function BalanceRow({
  name,
  netBalance,
}: {
  name: string;
  netBalance: number;
}) {
  const settled = netBalance === 0;
  const isOwed = netBalance > 0;
  return (
    <div className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-3.5">
      <Avatar name={name} size={32} />
      <span className="flex-1 text-[15px] font-medium text-text">{name}</span>
      <span
        className={cn(
          "tabular-amount inline-flex items-center gap-1.5 text-[15px] font-semibold",
          settled
            ? "text-secondary"
            : isOwed
              ? "text-positive"
              : "text-negative"
        )}
      >
        {settled && <CheckCircle2 size={15} />}
        {settled
          ? "Settled up"
          : isOwed
            ? `is owed ${currency.format(netBalance)}`
            : `owes ${currency.format(Math.abs(netBalance))}`}
      </span>
    </div>
  );
}
