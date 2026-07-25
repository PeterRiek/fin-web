import { Loader2 } from "lucide-react";

/** Full-viewport loading state — used while auth is resolving, never a bare blank screen. */
export function LoadingScreen() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Loader2 className="animate-spin text-secondary" size={28} />
    </div>
  );
}
