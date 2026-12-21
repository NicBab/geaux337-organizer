import Link from "next/link";
import { ScanLine, Ticket, CreditCard } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Card } from "@/components/ui/Card";
import { buttonClass } from "@/components/ui/Button";
import { TicketSalesMetrics } from "./TicketSalesMetrics";
import { TicketSalesTable } from "./TicketSalesTable";
import type { SalesCatalog } from "../tickets.types";

export function TicketSalesPage({ catalog }: { catalog: SalesCatalog }) {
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
      <TicketSalesMetrics
        rows={catalog.events}
        available={!catalog.unavailable}
      />
      <Card className="mt-5">
        <div className="p-5">
          <h2 className="font-semibold">Sales by event</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {catalog.preview && !catalog.unavailable
              ? `${catalog.organizerName} · Sample sales and 2% illustrative platform fees · not Stripe transactions.`
              : "Ticket sales will be available after backend integration."}
          </p>
        </div>
        {catalog.events.length ? (
          <>
            <TicketSalesTable events={catalog.events} />
            <p className="px-5 py-3 text-xs text-muted-foreground">
              *Organizer allocation is before Stripe processing fees; select an
              event to view its metrics.
            </p>
          </>
        ) : (
          <div className="p-8 text-center">
            <Ticket className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold">
              Ticket sales not connected
            </p>
          </div>
        )}
      </Card>
      <Card className="mt-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex gap-3">
            <CreditCard className="size-5 shrink-0 text-brand" />
            <div>
              <h2 className="text-sm font-semibold">Stripe payouts</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Not connected. Actual earnings and payouts will reflect verified
                Stripe transactions and processing fees.
              </p>
            </div>
          </div>
          <Link href="/settings" className={buttonClass("outline")}>
            Payout settings
          </Link>
        </div>
      </Card>
    </>
  );
}
