"use client";
import { createContext, useState, type ReactNode } from "react";
import type { EventCatalog, OrganizerEvent } from "../events.types";
type ContextValue = EventCatalog & {
  save: (event: OrganizerEvent) => boolean;
  cancel: (id: string) => void;
  removeDraft: (id: string) => void;
};
export const EventCatalogContext = createContext<ContextValue | null>(null);
export function EventCatalogProvider({
  catalog,
  children,
}: {
  catalog: EventCatalog;
  children: ReactNode;
}) {
  const [events, setEvents] = useState(catalog.events);
  function save(event: OrganizerEvent) {
    if (
      !catalog.preview ||
      catalog.unavailable ||
      !["draft", "published"].includes(event.status) ||
      (event.status === "published" && event.ticket_mode === "native") ||
      events.some(
        (item) =>
          item.id === event.id &&
          (item.status === "rejected" || item.status === "cancelled"),
      )
    )
      return false;
    setEvents((previous) =>
      previous.some((item) => item.id === event.id)
        ? previous.map((item) => (item.id === event.id ? event : item))
        : [event, ...previous],
    );
    return true;
  }
  function cancel(id: string) {
    if (!catalog.preview || catalog.unavailable) return;
    setEvents((previous) =>
      previous.map((item) =>
        item.id === id && item.status !== "rejected"
          ? { ...item, status: "cancelled" }
          : item,
      ),
    );
  }
  function removeDraft(id: string) {
    if (!catalog.preview || catalog.unavailable) return;
    setEvents((previous) =>
      previous.filter((item) => item.id !== id || item.status !== "draft"),
    );
  }
  return (
    <EventCatalogContext.Provider
      value={{ ...catalog, events, save, cancel, removeDraft }}
    >
      {children}
    </EventCatalogContext.Provider>
  );
}
