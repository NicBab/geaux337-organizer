"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { formatShortDay } from "@/lib/dates";
import { ticketCurrency as currency } from "./TicketSalesMetrics";
import type { SalesEvent } from "../tickets.types";

export function TicketSalesTable({ events }: { events: SalesEvent[] }) {
  const router = useRouter();
  return (
    <div className="relative overflow-x-auto">
      <table
        aria-label="Ticket sales"
        className="w-full min-w-[780px] border-collapse text-left text-[13px]"
      >
        <thead className="border-y border-border bg-muted/40 text-[11px] text-muted-foreground">
          <tr>
            {[
              "Event",
              "Tickets sold",
              "Available",
              "Checked in",
              "Total sales",
              "Geaux337",
              "Organizer*",
              "Refunded",
            ].map((title) => (
              <th key={title} scope="col" className="px-4 py-3 font-medium">
                {title}
              </th>
            ))}
            <th scope="col" className="px-4">
              <span className="sr-only">Open event</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {events.map((event) => {
            const href = `/ticketing/${event.id}`;
            return (
              <tr
                key={event.id}
                onClick={() => router.push(href)}
                className="cursor-pointer transition-colors hover:bg-muted/50"
              >
                <td className="px-4 py-3.5">
                  <Link
                    href={href}
                    onClick={(input) => input.stopPropagation()}
                    className="block font-semibold hover:text-brand"
                  >
                    {event.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatShortDay(event.startsAt)}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  {event.sold} / {event.capacity}
                </td>
                <td className="px-4 py-3.5">{event.capacity - event.sold}</td>
                <td className="px-4 py-3.5">
                  {event.checkedIn} / {event.sold}
                </td>
                <td className="px-4 py-3.5">
                  {currency(event.salesCents + event.refundedCents)}
                </td>
                <td className="px-4 py-3.5">
                  {currency(event.platformFeeCents)}
                </td>
                <td className="px-4 py-3.5">
                  {currency(event.salesCents - event.platformFeeCents)}
                </td>
                <td className="px-4 py-3.5">{currency(event.refundedCents)}</td>
                <td className="w-12 px-4">
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
