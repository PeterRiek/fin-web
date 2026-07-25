import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={cn(
        "min-h-11 w-full appearance-none rounded-sm border border-secondary bg-background px-3 py-2.5 pr-9 text-[15px] text-text focus:outline-none focus:ring-2 focus:ring-accent",
        className
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      size={16}
      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary"
    />
  </div>
));
Select.displayName = "Select";
