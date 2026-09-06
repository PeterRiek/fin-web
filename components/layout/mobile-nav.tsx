"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-context";
import { useMyInvites } from "@/lib/hooks/use-invites";
import { useIsModalOpen } from "@/lib/hooks/use-modal-open";
import { NAV_ITEMS } from "./nav-items";

/** Fixed bottom tab bar shown below md, replacing the desktop Sidebar. */
export function MobileNav() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { data: invites } = useMyInvites();
  const inviteCount = invites?.length ?? 0;
  // Hidden (not just covered) while a Modal is open — otherwise its own
  // fixed positioning can end up rendered on top of the sheet's content.
  const modalOpen = useIsModalOpen();

  if (modalOpen) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-secondary/40 bg-background md:hidden">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium",
              active ? "text-primary" : "text-text/70"
            )}
          >
            <Icon size={20} />
            {label}
            {href === "/invites" && inviteCount > 0 && (
              <span className="absolute right-1/4 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-accent px-1 text-[10px] font-semibold text-background">
                {inviteCount}
              </span>
            )}
          </Link>
        );
      })}
      <button
        onClick={() => confirm("Log out?") && logout()}
        className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-text/70"
      >
        <LogOut size={20} />
        Log out
      </button>
    </nav>
  );
}
