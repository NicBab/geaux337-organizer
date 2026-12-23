"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ChevronRight,
  ScanLine,
} from "lucide-react";
import { clientUrl } from "@/config/auth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import { formatShortDay, formatTime } from "@/lib/dates";
import type { StaffCatalog } from "../tickets.types";
import { useCheckIn } from "../hooks/useCheckIn";
import { TicketScanner } from "./TicketScanner";

export function StaffCheckInPage({ catalog }: { catalog: StaffCatalog }) {
  const checkIn = useCheckIn(catalog.organizations);
  const [organizationId, setOrganizationId] = useState(
    catalog.organizations.length === 1 ? catalog.organizations[0].id : "",
  );
  const [eventId, setEventId] = useState("");
  const organization = checkIn.organizations.find(
    (org) => org.id === organizationId,
  );
  const event = organization?.events.find((item) => item.id === eventId);
  function chooseOrganization(id: string) {
    setOrganizationId(id);
    setEventId("");
    checkIn.clear();
  }
  function chooseEvent(id: string) {
    setEventId(id);
    checkIn.clear();
  }
  const sold =
    event?.tickets.filter((ticket) => ticket.status !== "refunded").length ?? 0;
  const checkedIn =
    event?.tickets.filter((ticket) => ticket.status === "used").length ?? 0;
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-background px-4 pb-8 pt-4 sm:px-6">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-xl font-bold tracking-[-0.05em] text-brand">
            geaux337<span className="text-ember">.</span>
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Staff check-in
          </h1>
        </div>
        <Link
          href={catalog.preview ? "/team" : clientUrl + "/profile"}
          className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        >
          <ArrowLeft className="size-4" />{" "}
          {catalog.preview ? "Team" : "Profile"}
        </Link>
      </header>
      {catalog.preview ? (
        <p className="mb-5 rounded-xl border border-brand/20 bg-brand-soft p-3 text-xs text-brand">
          Owner-only development preview · fictional organizations and tickets.
        </p>
      ) : (
        <p className="mb-5 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
          Your organization memberships are live. Event lists and ticket
          scanning will be connected in the upcoming Events and Ticketing
          modules.
        </p>
      )}
      {catalog.unavailable ? (
        <Card className="p-5 text-sm text-muted-foreground">
          Staff memberships and ticket scanning are not connected.
        </Card>
      ) : (
        <>
          {!organization ? (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Select organization
              </h2>
              <div className="space-y-3">
                {checkIn.organizations.map((org) => (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => chooseOrganization(org.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left hover:border-brand/50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                      <Building2 className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {org.name}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {catalog.preview
                          ? `Event staff · ${org.events.length} ${org.events.length === 1 ? "event" : "events"}`
                          : "Ticket check-in access"}
                      </span>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <>
              <Card className="mb-4 p-4">
                <Label htmlFor="staff-organization">Working for</Label>
                {checkIn.organizations.length > 1 ? (
                  <div className="mt-2">
                    <Select
                      id="staff-organization"
                      value={organization.id}
                      onChange={(input) =>
                        chooseOrganization(input.target.value)
                      }
                    >
                      {checkIn.organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-semibold">
                    {organization.name}
                  </p>
                )}
              </Card>
              {!catalog.preview ? (
                <Card className="p-5 text-sm text-muted-foreground">
                  <p className="font-semibold text-foreground">
                    Check-in not available yet
                  </p>
                  <p className="mt-2">
                    Events and ticket scanning are not connected. Your selected
                    organization is {organization.name}.
                  </p>
                </Card>
              ) : !event ? (
                <section>
                  <h2 className="mb-3 text-lg font-semibold">Select event</h2>
                  <div className="space-y-3">
                    {organization.events.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => chooseEvent(item.id)}
                        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left hover:border-brand/50"
                      >
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                          <CalendarDays className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">
                            {item.title}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {formatShortDay(item.startsAt)} ·{" "}
                            {formatTime(item.startsAt)}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {item.venue}
                          </span>
                        </span>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </button>
                    ))}
                    {!organization.events.length && (
                      <p className="text-sm text-muted-foreground">
                        No events are available for this organization.
                      </p>
                    )}
                  </div>
                </section>
              ) : (
                <>
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold leading-tight">
                        {event.title}
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {event.venue} · {formatShortDay(event.startsAt)}
                      </p>
                    </div>
                    <Button variant="outline" onClick={() => chooseEvent("")}>
                      Change event
                    </Button>
                  </div>
                  <div className="mb-4 grid grid-cols-2 gap-3">
                    {[
                      { label: "Tickets sold", value: sold },
                      { label: "Checked in", value: `${checkedIn} / ${sold}` },
                      {
                        label: "Available spots",
                        value: event.capacity - sold,
                      },
                      { label: "Awaiting check-in", value: sold - checkedIn },
                    ].map((item) => (
                      <Card key={item.label} className="p-3 sm:p-4">
                        <p className="text-xs text-muted-foreground">
                          {item.label}
                        </p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums">
                          {item.value}
                        </p>
                      </Card>
                    ))}
                  </div>
                  <TicketScanner
                    key={`${organization.id}-${event.id}`}
                    event={event}
                    result={checkIn.result}
                    onScan={(code) =>
                      checkIn.scan(organization.id, event.id, code)
                    }
                  />
                </>
              )}
            </>
          )}
          <div className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
            <ScanLine className="size-4 shrink-0" />
            {catalog.preview
              ? "Staff can only view events and validate sample tickets in their selected organization. No sales amounts or owner controls are available."
              : "Staff access is restricted to the selected organization. No sales amounts or owner controls are available."}
          </div>
        </>
      )}
    </main>
  );
}
