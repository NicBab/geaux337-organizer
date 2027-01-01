"use client";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { authorizedRequest } from "@/features/auth/api/authorized-api";
export function useAuthorizedPage<T>(path: string) {
  const { getToken, userId, sessionId, isLoaded } = useAuth();
  const [generation, setGeneration] = useState(0);
  const key = JSON.stringify([userId, sessionId, path, generation]);
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!isLoaded || !userId) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const data = await authorizedRequest<T>(
          await getToken(),
          path,
          undefined,
          controller.signal,
        );
        if (!controller.signal.aborted) setResult({ key, data });
      } catch (e) {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: e instanceof Error ? e.message : "Service unavailable",
          });
      }
    })();
    return () => controller.abort();
  }, [key, path, getToken, isLoaded, userId]);
  const current = result?.key === key ? result : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current && !!userId,
    refresh: () => setGeneration((n) => n + 1),
    getToken,
    identity: JSON.stringify([userId, sessionId]),
  };
}
