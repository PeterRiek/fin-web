"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { getAuth, setAuth, clearAuth, subscribeAuth, type StoredAuth } from "./token";
import { login as loginRequest, registerUser } from "@/lib/api/endpoints/auth";

type AuthContextValue = {
  auth: StoredAuth | null;
  /** true once we're past hydration and `auth` can be trusted to reflect localStorage */
  isReady: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function subscribeToAuth(onStoreChange: () => void) {
  return subscribeAuth(() => onStoreChange());
}

// isReady has no real "store" to subscribe to — it's just server-vs-client,
// which useSyncExternalStore already resolves correctly across hydration.
function noopSubscribe() {
  return () => {};
}
const getReadyOnClient = () => true;
const getReadyOnServer = () => false;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSyncExternalStore(subscribeToAuth, getAuth, () => null);
  const isReady = useSyncExternalStore(
    noopSubscribe,
    getReadyOnClient,
    getReadyOnServer
  );

  const login = useCallback(async (username: string, password: string) => {
    const token = await loginRequest(username, password);
    setAuth({ token: token.access_token, username });
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      await registerUser({ username, email, password });
      await login(username, password);
    },
    [login]
  );

  const logout = useCallback(() => {
    clearAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ auth, isReady, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
