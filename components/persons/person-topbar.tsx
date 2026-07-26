"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "", label: "Overview" },
  { href: "/transactions", label: "Transactions" },
  { href: "/balances", label: "Balances" },
  { href: "/accounts", label: "Accounts" },
];

export function PersonTopbar({
  personId,
  personName,
}: {
  personId: number;
  personName: string;
}) {
  const pathname = usePathname();
  const base = `/persons/${personId}`;

  return (
    <div className="border-b border-secondary/40 bg-background px-4 sm:px-6">
      <h1 className="pt-5 text-xl font-semibold text-text">{personName}</h1>
      <nav className="mt-4 flex gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const href = `${base}${tab.href}`;
          const active = pathname === href;
          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-text/70 hover:text-text"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
