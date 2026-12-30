"use client";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { claimRequest } from "../api/claims";

export function useClaimsRequest<T>(path: string | null) {
  const { getToken, sessionId } = useAuth();
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    revision: number;
    sessionId: string;
    data?: T;
    error?: string;
  }>();
  useEffect(() => {
    if (!sessionId || path === null) return;
    let cancelled = false;
    void getToken()
      .then((token) => claimRequest<T>(token, path))
      .then((data) => {
        if (!cancelled) setResult({ path, revision, sessionId, data });
      })
      .catch((error: unknown) => {
        if (!cancelled)
          setResult({
            path,
            revision,
            sessionId,
            error:
              error instanceof Error ? error.message : "Unable to load claims.",
          });
      });
    return () => {
      cancelled = true;
    };
  }, [getToken, sessionId, path, revision]);
  const current =
    result?.sessionId === sessionId &&
    result?.path === path &&
    result?.revision === revision
      ? result
      : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: path !== null && !current,
    refresh: () => setRevision((n) => n + 1),
    getToken,
  };
}
