"use client";
import { useState } from "react";
import Link from "next/link";
import { ScanLine, Ticket, Wallet, CreditCard, Users } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Card } from "@/components/ui/Card";
import { buttonClass } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import { formatShortDay } from "@/lib/dates";
import type { SalesCatalog } from "../tickets.types";
const currency = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export function TicketSalesPage({ catalog }: { catalog: SalesCatalog }) {
  const [eventId, setEventId] = useState(catalog.events[0]?.id ?? "");
  const event = catalog.events.find((item) => item.id === eventId);
  const metrics = event
    ? [
        {
          label: "Ticket sales",
          value: currency(event.salesCents),
          icon: Wallet,
          caption: "After refunds, before fees",
        },
        {
          label: "Tickets sold",
          value: `${event.sold} / ${event.capacity}`,
          icon: Ticket,
          caption: `${event.capacity - event.sold} remaining`,
        },
        {
          label: "Checked in",
          value: `${event.checkedIn} / ${event.sold}`,
          icon: Users,
          caption: `${event.sold - event.checkedIn} awaiting arrival`,
        },
        {
          label: "Refunded tickets",
          value: String(event.refunded),
          icon: CreditCard,
          caption: currency(event.refundedCents),
        },
      ]
    : [];
  return (
    <>
      <PageHeading
        title="Ticketing"
        description="Sales, availability and attendance for your organization's events."
        actions={
          catalog.preview && !catalog.unavailable ? (
            <Link href="/staff" className={buttonClass("primary")}>
              <ScanLine className="size-4" /> Preview check-in
            </Link>
          ) : undefined
        }
      />
      {event ? (
        <>
          <Card className="mb-5 p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">
                  Sample organization
                </p>
                <p className="mt-1 text-base font-semibold">
                  {catalog.organizerName}
                </p>
              </div>
              <div className="w-full max-w-sm">
                <Label htmlFor="sales-event">Select event</Label>
                <div className="mt-2">
                  <Select
                    id="sales-event"
                    value={eventId}
                    onChange={(input) => setEventId(input.target.value)}
                  >
                    {catalog.events.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon, caption }) => (
              <Card key={label} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <Icon className="size-5 shrink-0 text-brand" />
                </div>
                <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
              </Card>
            ))}
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card className="p-5">
              <h2 className="text-base font-semibold">{event.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatShortDay(event.startsAt)} · {event.venue}
              </p>
              <h3 className="mt-6 text-sm font-semibold">Ticket inventory</h3>
              <div
                className="mt-3 flex h-4 overflow-hidden rounded-full bg-muted"
                aria-label="Ticket inventory distribution"
              >
                <div
                  className="bg-bayou"
                  style={{
                    width: `${(event.checkedIn / event.capacity) * 100}%`,
                  }}
                />
                <div
                  className="bg-brand"
                  style={{
                    width: `${((event.sold - event.checkedIn) / event.capacity) * 100}%`,
                  }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-bayou" />
                  {event.checkedIn} checked in
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-brand" />
                  {event.sold - event.checkedIn} not checked in
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-muted-foreground/40" />
                  {event.capacity - event.sold} available
                </span>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                Independent sample reporting. Scanner changes are local to its
                preview and do not change these sales records.
              </p>
            </Card>
            <Card className="p-5">
              <CreditCard className="size-6 text-brand" />
              <h2 className="mt-3 text-base font-semibold">Stripe payouts</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Not connected. The organizer&apos;s net earnings, fees, and
                payouts will be calculated from verified Stripe transactions
                when enabled.
              </p>
              <Link
                href="/settings"
                className={`${buttonClass("outline")} mt-4 w-full`}
              >
                Payout settings
              </Link>
            </Card>
          </div>
        </>
      ) : (
        <Card className="p-8 text-center">
          <Ticket className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold">
            Ticket sales not connected
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Payment and ticket reporting require server integration.
          </p>
        </Card>
      )}
    </>
  );
}
