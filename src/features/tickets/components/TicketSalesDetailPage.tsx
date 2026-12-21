import Link from "next/link";
import { ArrowLeft, ScanLine } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Card } from "@/components/ui/Card";
import { buttonClass } from "@/components/ui/Button";
import {
  TicketSalesMetrics,
  ticketCurrency as currency,
} from "./TicketSalesMetrics";
import { formatShortDay } from "@/lib/dates";
import type { SalesEvent } from "../tickets.types";

export function TicketSalesDetailPage({
  event,
  organizerName,
}: {
  event: SalesEvent;
  organizerName?: string;
}) {
  const checkedInPercent =
    event.capacity > 0 ? (event.checkedIn / event.capacity) * 100 : 0;
  const soldPercent =
    event.capacity > 0
      ? ((event.sold - event.checkedIn) / event.capacity) * 100
      : 0;
  const breakdown = [
    ["Gross ticket sales", currency(event.salesCents + event.refundedCents)],
    ["Refunds", currency(event.refundedCents)],
    ["Sales after refunds", currency(event.salesCents)],
    ["Geaux337 allocation", currency(event.platformFeeCents)],
    [
      "Organizer allocation before Stripe fees",
      currency(event.salesCents - event.platformFeeCents),
    ],
  ];
  return (
    <>
      <div className="mb-4">
        <Link href="/ticketing" className={buttonClass("ghost")}>
          <ArrowLeft className="size-4" /> Back to ticketing
        </Link>
      </div>
      <PageHeading
        title={event.title}
        description={`${organizerName ?? "Organization"} · ${formatShortDay(event.startsAt)} · ${event.venue}`}
        actions={
          <Link href="/staff" className={buttonClass("primary")}>
            <ScanLine className="size-4" /> Preview check-in
          </Link>
        }
      />
      <p className="mb-4 text-xs text-muted-foreground">
        Sample event report · 2% illustrative platform fee · no actual
        transactions.
      </p>
      <TicketSalesMetrics rows={[event]} />
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">Ticket inventory</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {event.capacity} total capacity
          </p>
          <div
            className="mt-5 flex h-4 overflow-hidden rounded-full bg-muted"
            aria-label="Ticket inventory distribution"
          >
            <div
              className="bg-bayou"
              style={{ width: `${checkedInPercent}%` }}
            />
            <div className="bg-brand" style={{ width: `${soldPercent}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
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
          <p className="mt-5 text-xs text-muted-foreground">
            Scanner preview changes are local and do not update this sample
            report.
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Sales breakdown</h2>
          <dl className="mt-4 divide-y divide-border text-sm">
            {breakdown.map(([label, amount]) => (
              <div
                key={label}
                className="flex items-start justify-between gap-3 py-3"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="shrink-0 font-semibold tabular-nums">
                  {amount}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            Stripe processing fees and actual payouts are not connected.
            Allocations are not settled balances.
          </p>
          <Link href="/settings" className={`${buttonClass("outline")} mt-4`}>
            Payout settings
          </Link>
        </Card>
      </div>
    </>
  );
}
