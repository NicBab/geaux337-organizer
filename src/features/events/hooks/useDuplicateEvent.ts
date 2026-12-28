"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEventCatalog } from "./useEventCatalog";
import { EventRequestError } from "../api/event-catalog";
import type { OrganizerEvent } from "../events.types";
export function useDuplicateEvent() {
  const { duplicate, busy, unavailable } = useEventCatalog();
  const router = useRouter();
  const requests = useRef(new Map<string, string>());
  const [error, setError] = useState("");
  async function copy(event: OrganizerEvent) {
    if (busy || unavailable) return;
    setError("");
    const requestId = requests.current.get(event.id) ?? crypto.randomUUID();
    requests.current.set(event.id, requestId);
    try {
      const draft = await duplicate(event, requestId);
      requests.current.delete(event.id);
      router.push(`/events/${draft.id}`);
    } catch (error) {
      if (error instanceof EventRequestError && error.status < 500)
        requests.current.delete(event.id);
      setError(
        error instanceof Error
          ? error.message
          : "Could not confirm duplication. Retry from this row.",
      );
    }
  }
  return { copy, error, disabled: busy || unavailable };
}
