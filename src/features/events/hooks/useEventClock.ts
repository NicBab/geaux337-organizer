"use client";
import { useCallback, useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  const interval = window.setInterval(callback, 1000);
  window.addEventListener("focus", callback);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", callback);
    document.removeEventListener("visibilitychange", callback);
  };
}
function snapshot() {
  return Math.floor(Date.now() / 1000) * 1000;
}
export function useEventClock(initialNow: number) {
  const serverSnapshot = useCallback(() => initialNow, [initialNow]);
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
