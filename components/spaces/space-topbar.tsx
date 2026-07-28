"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Pencil, Home, Receipt, Scale, Users } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { href: "", label: "Overview", icon: Home },
  { href: "/transactions", label: "Transactions", icon: Receipt },
  { href: "/balances", label: "Balances", icon: Scale },
  { href: "/members", label: "Members", icon: Users },
];

export function SpaceTopbar({
  spaceId,
  spaceName,
}: {
  spaceId: number;
  spaceName: string;
}) {
  const pathname = usePathname();
  const base = `/spaces/${spaceId}`;

  return (
    <div className="border-b border-secondary/40 bg-background px-4 sm:px-6">
      <div className="flex items-center justify-between gap-2 mt-5">
        <div className="flex items-center text-center gap-2">
          <h1 className="text-xl font-semibold">{spaceName}</h1>
          <Link
            href={`${base}/edit`}
            className="rounded-sm text-text/50 transition-colors hover:bg-secondary/20 hover:text-text flex items-center justify-center"
            aria-label="Edit space"
          >
            <Pencil size={18} />
          </Link>
        </div>
        <Link
          href="/spaces"
          className="rounded-sm p-1.5 text-text/70 transition-colors hover:bg-secondary/20 hover:text-text"
          aria-label="Back to spaces"
        >
          <ArrowLeft size={20} />
        </Link>
      </div>
      <nav className="mt-4 flex w-full gap-1">
        {TABS.map((tab) => {
          const href = `${base}${tab.href}`;
          const active = pathname === href;
          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 truncate border-b-2 px-3 py-2.5 text-center text-sm font-medium transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-text/70 hover:text-text"
              )}
            >
              <tab.icon size={15} />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
