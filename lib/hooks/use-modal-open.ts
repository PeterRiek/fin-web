import { useEffect, useSyncExternalStore } from "react";

let openCount = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return openCount > 0;
}

/** True while any Modal is mounted — lets MobileNav hide itself so it can never render on top of the sheet. */
export function useIsModalOpen() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/** Call from Modal's mount effect. */
export function useRegisterModalOpen() {
  useEffect(() => {
    openCount++;
    listeners.forEach((l) => l());
    return () => {
      openCount--;
      listeners.forEach((l) => l());
    };
  }, []);
}
