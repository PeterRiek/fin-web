import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";

/** Shared class string so non-<button> elements (e.g. next/link) can look like a Button. */
export function buttonClasses(variant: Variant = "primary", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-[15px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" && "bg-primary text-background hover:opacity-90",
    variant === "secondary" &&
      "bg-secondary/30 text-text hover:bg-secondary/50",
    variant === "ghost" && "text-accent hover:bg-secondary/20",
    className
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }
>(({ className, variant = "primary", ...props }, ref) => (
  <button ref={ref} className={buttonClasses(variant, className)} {...props} />
));
Button.displayName = "Button";
