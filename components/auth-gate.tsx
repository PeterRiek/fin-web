"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { LoadingScreen } from "@/components/ui/loading-screen";

/** Redirects to /login once we know (post-hydration) there's no stored token. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { auth, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !auth) {
      router.replace("/login");
    }
  }, [isReady, auth, router]);

  if (!isReady || !auth) return <LoadingScreen />;

  return <>{children}</>;
}
