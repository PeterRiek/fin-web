"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-context";
import { useMyInvites } from "@/lib/hooks/use-invites";
import { Logo } from "@/components/ui/logo";
import { NAV_ITEMS } from "./nav-items";

/** Desktop-only left sidebar; hidden below md, see MobileNav for the small-viewport equivalent. */
export function Sidebar() {
  const pathname = usePathname();
  const { auth, logout } = useAuth();
  const { data: invites } = useMyInvites();
  const inviteCount = invites?.length ?? 0;

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-secondary/40 bg-background px-3 py-4 md:flex">
      <div className="mb-6 px-2 text-primary">
        <Logo className="h-5 w-auto" />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-[15px] font-medium transition-colors",
                active
                  ? "bg-secondary/30 text-primary"
                  : "text-text/80 hover:bg-secondary/15"
              )}
            >
              <Icon size={18} />
              {label}
              {href === "/invites" && inviteCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-pill bg-accent px-1.5 text-xs font-semibold text-background">
                  {inviteCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex items-center justify-between px-2 pt-4 text-sm text-secondary">
        <span className="truncate">{auth?.username}</span>
        <button
          onClick={() => confirm("Log out?") && logout()}
          className="rounded-sm p-1.5 text-text/70 transition-colors hover:bg-secondary/20"
          title="Log out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
