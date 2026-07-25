const STORAGE_KEY = "fin.auth";

export type StoredAuth = {
  token: string;
  username: string;
};

type Listener = (auth: StoredAuth | null) => void;

let current: StoredAuth | null = null;
let hydrated = false;
const listeners = new Set<Listener>();

function readFromStorage(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    return null;
  }
}

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  current = readFromStorage();
}

export function getAuth(): StoredAuth | null {
  hydrate();
  return current;
}

export function getToken(): string | null {
  return getAuth()?.token ?? null;
}

export function setAuth(auth: StoredAuth) {
  current = auth;
  hydrated = true;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }
  listeners.forEach((listener) => listener(current));
}

export function clearAuth() {
  current = null;
  hydrated = true;
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  listeners.forEach((listener) => listener(current));
}

export function subscribeAuth(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
