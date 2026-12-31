"use client";
import { useRef, useState } from "react";
import type { EventFormValues, EventWrite } from "../events.types";
import { EventRequestError } from "../api/event-catalog";
import type { useEventForm } from "./useEventForm";

type Intent = "draft" | "published";
export type BatchEntry = {
  id: string;
  values: EventFormValues;
  error?: string;
  retryIntent?: Intent;
};
const maxEvents = 20;
export function useEventBatch(
  form: ReturnType<typeof useEventForm>,
  save: (input: EventWrite, requestId: string) => Promise<unknown>,
) {
  const [entries, setEntries] = useState<BatchEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const running = useRef(false);
  const active = entries.length > 0 || editingId !== null;
  const count = entries.length + (form.dirty ? 1 : 0);
  function current(): BatchEntry {
    return { id: editingId ?? crypto.randomUUID(), values: form.values };
  }
  function add() {
    if (running.current || !form.dirty || count > maxEvents) return;
    if (!form.build("draft")) {
      setNotice("Review the marked fields before adding the event.");
      return;
    }
    const entry = current();
    setEntries((previous) => [...previous, entry]);
    setEditingId(null);
    form.resetForAnother();
    setNotice("");
    return true;
  }
  function edit(id: string) {
    if (running.current) return;
    const row = entries.find((entry) => entry.id === id);
    if (!row || row.retryIntent) return;
    if (
      form.dirty &&
      !window.confirm("Discard the unsaved event currently in the form?")
    )
      return;
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
    setEditingId(id);
    form.load(row.values);
    setNotice("");
    return true;
  }
  function remove(id: string) {
    if (running.current) return;
    setEntries((previous) =>
      previous.filter((entry) => entry.id !== id || entry.retryIntent),
    );
  }
  async function submit(intent: Intent): Promise<boolean> {
    if (running.current || count < 1 || count > maxEvents) return false;
    const pending = [...entries, ...(form.dirty ? [current()] : [])];
    if (
      pending.some((entry) => entry.retryIntent && entry.retryIntent !== intent)
    ) {
      setNotice(
        "Retry the previous submission using the same publication option first.",
      );
      return false;
    }
    if (
      intent === "published" &&
      pending.some((entry) => entry.values.promotion_plan !== "standard")
    ) {
      setNotice(
        "Save paid-promotion events as drafts, then publish and checkout individually. Bulk publishing is for standard listings.",
      );
      return false;
    }
    const inputs = pending.map((entry) =>
      form.build(intent, entry.values, false),
    );
    if (inputs.some((input) => !input)) {
      setEntries((previous) =>
        previous.map((entry) => ({
          ...entry,
          error: form.build(intent, entry.values, false)
            ? undefined
            : "Complete or correct this event before submitting.",
        })),
      );
      if (form.dirty) form.build(intent);
      setNotice("Review all events before submitting the batch.");
      return false;
    }
    running.current = true;
    setBusy(true);
    setNotice("");
    setEntries(pending);
    setEditingId(null);
    form.resetForAnother();
    let completed = 0;
    try {
      for (const [index, entry] of pending.entries()) {
        try {
          const input = inputs[index];
          if (!input) throw new Error("Invalid event");
          await save(input, entry.id);
          completed++;
          setEntries((previous) =>
            previous.filter((row) => row.id !== entry.id),
          );
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Event request failed.";
          const uncertain =
            !(error instanceof EventRequestError) || error.status >= 500;
          setEntries((previous) =>
            previous.map((row) =>
              row.id === entry.id
                ? {
                    ...row,
                    error: message,
                    retryIntent: uncertain ? intent : undefined,
                  }
                : row,
            ),
          );
          setNotice(
            `${completed} of ${pending.length} saved. ${uncertain ? "Result not confirmed. Retry the same option safely." : "Correct the failed event and retry."}`,
          );
          return false;
        }
      }
      setNotice(
        `${completed} events ${intent === "draft" ? "saved as drafts" : "published"}.`,
      );
      return true;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return {
    entries,
    editingId,
    active,
    count,
    busy,
    notice,
    add,
    edit,
    remove,
    submit,
    maxEvents,
  };
}
