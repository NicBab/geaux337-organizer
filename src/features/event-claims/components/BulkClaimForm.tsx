"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { claimRequest } from "../api/claims";
import type { ClaimEvent } from "../event-claims.types";

export function BulkClaimForm({
  venueId,
  events,
  getToken,
  refresh,
}: {
  venueId: string;
  events: ClaimEvent[];
  getToken: () => Promise<string | null>;
  refresh: () => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [relationship, setRelationship] = useState("OWNER");
  const [evidence, setEvidence] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ids = selected.filter((id) => events.some((event) => event.id === id));
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || !authorized || !ids.length) return;
        setBusy(true);
        setError("");
        try {
          await claimRequest(await getToken(), "/bulk", {
            venueId,
            eventIds: ids,
            relationship,
            evidence,
            officialUrl,
            authorized: true,
          });
          setSelected([]);
          refresh();
        } catch (e) {
          setError(e instanceof Error ? e.message : "Unable to submit claims.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-sm text-muted-foreground">
        Request up to 20 events at once. Only select events you are actually
        authorized to manage. Each request is reviewed separately.
      </p>
      {events.length === 0 ? (
        <p>No matching unclaimed events.</p>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border">
          <label className="flex gap-3 p-3">
            <input
              type="checkbox"
              checked={ids.length === Math.min(20, events.length)}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? events.slice(0, 20).map((event) => event.id)
                    : [],
                )
              }
            />{" "}
            Select up to 20
          </label>
          {events.map((event) => (
            <label
              className="flex items-center gap-3 p-3 text-sm"
              key={event.id}
            >
              <input
                type="checkbox"
                checked={ids.includes(event.id)}
                disabled={!ids.includes(event.id) && ids.length >= 20}
                onChange={(e) =>
                  setSelected((old) =>
                    e.target.checked
                      ? [...old, event.id]
                      : old.filter((id) => id !== event.id),
                  )
                }
              />
              <span>
                <span className="block font-medium">{event.title}</span>
                {event.startsAt
                  ? new Date(event.startsAt).toLocaleString()
                  : ""}
              </span>
            </label>
          ))}
        </div>
      )}
      <label className="block text-sm">
        Your relationship
        <Select
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
        >
          <option value="OWNER">Owner</option>
          <option value="MANAGER">Manager</option>
          <option value="PROMOTER">Promoter</option>
          <option value="REPRESENTATIVE">Authorized representative</option>
        </Select>
      </label>
      <label className="block text-sm">
        Official page (HTTPS)
        <Input
          required
          type="url"
          maxLength={2048}
          value={officialUrl}
          onChange={(e) => setOfficialUrl(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        Verification details for selected events
        <Textarea
          required
          minLength={10}
          maxLength={2000}
          rows={3}
          value={evidence}
          onChange={(e) => setEvidence(e.target.value)}
        />
      </label>
      <label className="flex gap-2 text-sm">
        <input
          type="checkbox"
          required
          checked={authorized}
          onChange={(e) => setAuthorized(e.target.checked)}
        />{" "}
        I am authorized to manage each selected event.
      </label>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy || !authorized || !ids.length}>
        {busy
          ? "Submitting…"
          : "Request ownership of " + ids.length + " events"}
      </Button>
    </form>
  );
}
