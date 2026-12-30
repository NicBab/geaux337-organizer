"use client";
import { useState } from "react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useClaimsRequest } from "../hooks/useClaimsRequest";
import { claimRequest } from "../api/claims";
import type { Claim, ClaimEvent, Venue } from "../event-claims.types";
import { BulkClaimForm } from "./BulkClaimForm";
import { clientUrl } from "@/config/auth";

export function EventClaimsPage() {
  const [venueId, setVenueId] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const venues = useClaimsRequest<{ venues: Venue[] }>("/venues");
  const mine = useClaimsRequest<{ claims: Claim[] }>("/mine?page=" + page);
  const selected = venues.data?.venues.some((v) => v.id === venueId)
    ? venueId
    : null;
  const candidates = useClaimsRequest<{ events: ClaimEvent[] }>(
    selected ? "/venues/" + selected + "/events" : null,
  );
  function refresh() {
    venues.refresh();
    mine.refresh();
    candidates.refresh();
  }
  return (
    <>
      <PageHeading
        title="Claim existing events"
        description="Request ownership of previously imported events at your verified venues."
        actions={
          <Button variant="outline" onClick={refresh}>
            Refresh
          </Button>
        }
      />
      <Card className="space-y-4 p-4">
        <h2 className="text-lg font-semibold">Verified venues</h2>
        {venues.loading ? (
          <p>Loading venues…</p>
        ) : venues.error ? (
          <p role="alert" className="text-destructive">
            {venues.error}
          </p>
        ) : venues.data?.venues.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No verified venues yet. Find your event on the{" "}
            <a className="underline" href={clientUrl}>
              Geaux337 feed
            </a>
            , request a claim and venue verification. The administrator must
            approve it.
          </p>
        ) : (
          <Select
            aria-label="Verified venue"
            value={selected ?? ""}
            onChange={(e) => setVenueId(e.target.value)}
          >
            <option value="">Select verified venue</option>
            {venues.data?.venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.venueName} · {v.address}, {v.city}
              </option>
            ))}
          </Select>
        )}
        {candidates.loading && <p>Loading matching events…</p>}
        {candidates.error && (
          <p role="alert" className="text-destructive">
            {candidates.error}
          </p>
        )}
        {selected && candidates.data && (
          <BulkClaimForm
            key={selected}
            venueId={selected}
            events={candidates.data.events}
            getToken={candidates.getToken}
            refresh={() => {
              setMessage("Selected claims submitted for review.");
              refresh();
            }}
          />
        )}
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </Card>
      <Card className="mt-5 space-y-3 p-4">
        <h2 className="text-lg font-semibold">My claim requests</h2>
        {mine.loading && <p>Loading…</p>}
        {mine.error && <p role="alert">{mine.error}</p>}
        {mine.data?.claims.length === 0 && (
          <p className="text-muted-foreground text-sm">
            No requests on this page.
          </p>
        )}
        {mine.data?.claims.map((claim) => (
          <div
            className="flex flex-wrap justify-between gap-3 border-t border-border py-3 text-sm"
            key={claim.id}
          >
            <div>
              <p className="font-semibold">{claim.event.title}</p>
              <p>{claim.reviewReason}</p>
            </div>
            <span>{claim.status}</span>
          </div>
        ))}
        {mine.data?.claims.some((c) => c.status === "APPROVED") && (
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await claimRequest<{
                  transferred: number;
                  blocked: number;
                }>(await mine.getToken(), "/finalize", {});
                setMessage(
                  r.transferred +
                    " transferred; " +
                    r.blocked +
                    " need administrator review.",
                );
                refresh();
              } catch (e) {
                setMessage(
                  e instanceof Error ? e.message : "Unable to complete claims.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Complete approved claims
          </Button>
        )}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage((n) => n - 1)}
          >
            Previous
          </Button>
          <span>Page {page}</span>
          <Button
            variant="outline"
            disabled={mine.data?.claims.length !== 50}
            onClick={() => setPage((n) => n + 1)}
          >
            Next
          </Button>
        </div>
      </Card>
    </>
  );
}
