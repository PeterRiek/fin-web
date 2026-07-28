"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pencil } from "lucide-react";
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
      <div className="flex items-center align-middle gap-2 pt-5">
        <h1 className="text-xl font-semibold leading-none text-middle">{personName}</h1>
        <Link
          href={`${base}/edit`}
          className="translate-y-px rounded-sm text-text/50 transition-colors hover:bg-secondary/20 hover:text-text flex items-center justify-center"
          aria-label="Edit person"
        >
          <Pencil size={18} />
        </Link>
      </div>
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
