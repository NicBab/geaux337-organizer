"use client";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { searchEventLocations } from "../api/event-catalog";
import type { LocationSuggestion } from "../events.types";

type SearchResult = {
  key: string;
  locations: LocationSuggestion[];
  error?: string;
};
export function useLocationSearch(
  address: string,
  city: string,
  enabled: boolean,
  organizationId: string,
) {
  const { getToken, sessionId } = useAuth();
  const query = address.trim();
  const key = JSON.stringify([sessionId, query, city, organizationId]);
  const [snapshot, setSnapshot] = useState<SearchResult | null>(null);
  const [revision, setRevision] = useState(0);
  const requestKey = JSON.stringify([key, revision]);
  const active =
    !!sessionId &&
    enabled &&
    query.length >= 3 &&
    query.length <= 300 &&
    !!organizationId;
  useEffect(() => {
    if (!active) return;
    let current = true;
    const timer = window.setTimeout(async () => {
      try {
        const data = await searchEventLocations(
          await getToken(),
          organizationId,
          query,
          city,
        );
        if (current)
          setSnapshot({ key: requestKey, locations: data.locations });
      } catch (error) {
        if (current)
          setSnapshot({
            key: requestKey,
            locations: [],
            error:
              error instanceof Error
                ? error.message
                : "Address search unavailable.",
          });
      }
    }, 650);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [active, requestKey, query, city, getToken, organizationId]);
  const result = active && snapshot?.key === requestKey ? snapshot : null;
  return {
    locations: result?.locations ?? [],
    error: result?.error,
    loading: active && !result,
    empty: !!result && !result.error && !result.locations.length,
    retry: () => setRevision((value) => value + 1),
  };
}
