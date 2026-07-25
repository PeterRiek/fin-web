import { Avatar } from "@/components/ui/avatar";

const currency = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

export function BalanceRow({
  name,
  netBalance,
}: {
  name: string;
  netBalance: number;
}) {
  const isOwed = netBalance >= 0;
  return (
    <div className="flex items-center gap-3 rounded-md border border-secondary/40 bg-background p-3.5">
      <Avatar name={name} size={32} />
      <span className="flex-1 text-[15px] font-medium text-text">{name}</span>
      <span
        className={`tabular-amount text-[15px] font-semibold ${
          isOwed ? "text-positive" : "text-negative"
        }`}
      >
        {isOwed
          ? `is owed ${currency.format(netBalance)}`
          : `owes ${currency.format(Math.abs(netBalance))}`}
      </span>
    </div>
  );
}
