"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

/**
 * Full-screen sheet on mobile, centered dialog on desktop (>=640px), per
 * DESIGN.md's Modal shell spec. Dimmed backdrop at all breakpoints.
 * `router.back()` both closes the modal and, for intercepted routes,
 * restores the underlying list URL.
 */
export function Modal({
  title,
  actions,
  children,
}: {
  title: string;
  /** Extra header controls (e.g. an edit button) rendered before the close button. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const close = () => router.back();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-text/40"
        onClick={close}
        aria-hidden
      />
      <div className="relative z-10 flex max-h-[90vh] w-full flex-col overflow-y-auto rounded-t-md bg-background sm:max-h-[85vh] sm:max-w-lg sm:rounded-md sm:border sm:border-secondary/40 sm:shadow-xl">
        <div className="flex items-center justify-between border-b border-secondary/30 px-5 py-4">
          <h2 className="text-lg font-semibold text-text">{title}</h2>
          <div className="flex items-center gap-1">
            {actions}
            <button
              onClick={close}
              className="rounded-sm p-1.5 text-text/70 transition-colors hover:bg-secondary/20"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </div>
  );
}
