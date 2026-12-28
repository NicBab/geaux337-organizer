"use client";
import { useEffect, useRef, useState } from "react";
import {
  listEvents,
  saveEvent,
  cancelEvent,
  duplicateEvent,
} from "../api/event-catalog";
import type { OrganizerEvent, EventWrite } from "../events.types";
import type { OrganizationMembership } from "@/features/organization/organization.types";

type Snapshot = {
  revision: number;
  records: OrganizerEvent[];
  error?: string;
  owners: OrganizationMembership[];
};
export function useLiveEventCatalog(getToken: () => Promise<string | null>) {
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await listEvents(await getToken());
        if (active)
          setSnapshot({
            revision,
            records: result.events,
            owners: result.owners,
          });
      } catch (error) {
        if (active)
          setSnapshot({
            revision,
            records: [],
            owners: [],
            error:
              error instanceof Error ? error.message : "Unable to load events.",
          });
      }
    })();
    return () => {
      active = false;
    };
  }, [getToken, revision]);
  const current = snapshot?.revision === revision ? snapshot : null;
  const unavailable = !current || !!current.error;
  async function mutate(
    work: (token: string | null) => Promise<OrganizerEvent>,
  ) {
    if (unavailable || writing.current)
      throw new Error(
        "Event service is busy or unavailable. Refresh and try again.",
      );
    writing.current = true;
    setBusy(true);
    try {
      const event = await work(await getToken());
      setSnapshot((previous) =>
        previous?.revision === revision
          ? {
              ...previous,
              records: previous.records.some((row) => row.id === event.id)
                ? previous.records.map((row) =>
                    row.id === event.id ? event : row,
                  )
                : [event, ...previous.records],
            }
          : previous,
      );
      return event;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  return {
    records: current?.records ?? [],
    owners: current?.owners ?? [],
    loading: !current,
    unavailable,
    error: current?.error,
    busy,
    refresh: () => {
      if (!writing.current) setRevision((value) => value + 1);
    },

    save: (
      organizationId: string,
      input: EventWrite,
      existing?: OrganizerEvent,
      requestId?: string,
    ) => {
      if (!current?.owners.some((org) => org.id === organizationId))
        throw new Error("Select an active organization.");
      return mutate((token) =>
        saveEvent(token, organizationId, input, existing, requestId),
      );
    },
    duplicate: (event: OrganizerEvent, requestId: string) => {
      if (!current?.owners.some((org) => org.id === event.organizationId))
        throw new Error("Select an active organization.");
      return mutate((token) => duplicateEvent(token, event, requestId));
    },
    cancel: (event: OrganizerEvent) =>
      mutate((token) => cancelEvent(token, event)),
  };
}
