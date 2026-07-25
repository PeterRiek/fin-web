"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { LoadingScreen } from "@/components/ui/loading-screen";

export default function RootPage() {
  const { auth, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;
    router.replace(auth ? "/spaces" : "/login");
  }, [isReady, auth, router]);

  return <LoadingScreen />;
}
