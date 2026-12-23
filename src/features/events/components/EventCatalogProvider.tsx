"use client";
import { createContext, type ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";
import { useLiveEventCatalog } from "../hooks/useLiveEventCatalog";
import { promotionAt } from "../event-promotions";
import { useEventClock } from "../hooks/useEventClock";
import type { OrganizerEvent } from "../events.types";

type Catalog = ReturnType<typeof useLiveEventCatalog> & {
  events: OrganizerEvent[];
};
export const EventCatalogContext = createContext<Catalog | null>(null);
export function EventCatalogProvider({ children }: { children: ReactNode }) {
  const { getToken, sessionId, isLoaded, isSignedIn } = useAuth();
  if (!isLoaded)
    return (
      <p className="p-6 text-sm text-muted-foreground">Loading workspace…</p>
    );
  if (!isSignedIn || !sessionId)
    return (
      <p className="p-6 text-sm text-muted-foreground">Sign in to continue.</p>
    );
  return (
    <SessionCatalog key={sessionId} getToken={getToken}>
      {children}
    </SessionCatalog>
  );
}
function SessionCatalog({
  getToken,
  children,
}: {
  getToken: () => Promise<string | null>;
  children: ReactNode;
}) {
  const catalog = useLiveEventCatalog(getToken);
  const now = useEventClock(0);
  const events = catalog.records
    .map((record) => {
      if (record.status !== "published" && record.status !== "passed")
        return record;
      if (record.archiveAt && Date.parse(record.archiveAt) <= now)
        return { ...record, status: "archived" as const };
      if (record.end_time && Date.parse(record.end_time) <= now)
        return { ...record, status: "passed" as const };
      return record;
    })
    .map((record) => promotionAt(record, now));
  return (
    <EventCatalogContext.Provider
      value={{ ...catalog, events, records: events }}
    >
      {children}
    </EventCatalogContext.Provider>
  );
}
