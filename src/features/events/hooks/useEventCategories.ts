"use client";
import { useEffect, useState } from "react";
import { listEventCategories } from "../api/event-catalog";
import type { CategoryOption } from "../events.types";
export function useEventCategories() {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    revision: number;
    categories: CategoryOption[];
    error?: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    listEventCategories(controller.signal)
      .then((categories) => {
        if (!controller.signal.aborted) setResult({ revision, categories });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({
            revision,
            categories: [],
            error: "Unable to load categories. Refresh and try again.",
          });
      });
    return () => controller.abort();
  }, [revision]);
  return {
    categories: result?.categories ?? [],
    categoriesLoading: result?.revision !== revision,
    categoriesError: result?.revision === revision ? result.error : undefined,
    refreshCategories: () => setRevision((value) => value + 1),
  };
}
