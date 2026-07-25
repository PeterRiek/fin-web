"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-context";
import { NAV_ITEMS } from "./nav-items";

/** Fixed bottom tab bar shown below md, replacing the desktop Sidebar. */
export function MobileNav() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-secondary/40 bg-background md:hidden">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium",
              active ? "text-primary" : "text-text/70"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
      <button
        onClick={logout}
        className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-text/70"
      >
        <LogOut size={20} />
        Log out
      </button>
    </nav>
  );
}
