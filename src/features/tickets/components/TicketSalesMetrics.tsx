import {
  Ticket,
  Wallet,
  Users,
  RotateCcw,
  CreditCard,
  Landmark,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { SalesEvent } from "../tickets.types";

export function ticketCurrency(cents: number) {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function TicketSalesMetrics({
  rows,
  available = true,
}: {
  rows: SalesEvent[];
  available?: boolean;
}) {
  const totals = rows.reduce(
    (sum, row) => ({
      sold: sum.sold + row.sold,
      capacity: sum.capacity + row.capacity,
      checkedIn: sum.checkedIn + row.checkedIn,
      refunded: sum.refunded + row.refunded,
      sales: sum.sales + row.salesCents,
      refunds: sum.refunds + row.refundedCents,
      platformFees: sum.platformFees + row.platformFeeCents,
    }),
    {
      sold: 0,
      capacity: 0,
      checkedIn: 0,
      refunded: 0,
      sales: 0,
      refunds: 0,
      platformFees: 0,
    },
  );
  const metrics = [
    {
      label: "Total ticket sales",
      value: ticketCurrency(totals.sales + totals.refunds),
      icon: Wallet,
      caption: "Gross sales before refunds and fees",
    },
    {
      label: "Geaux337 allocation",
      value: ticketCurrency(totals.platformFees),
      icon: CreditCard,
      caption: "Platform fees after refunds",
    },
    {
      label: "Organizer allocation",
      value: ticketCurrency(totals.sales - totals.platformFees),
      icon: Landmark,
      caption: "After refunds and platform fees; before Stripe fees",
    },
    {
      label: "Tickets sold",
      value: `${totals.sold} / ${totals.capacity}`,
      icon: Ticket,
      caption: `${totals.capacity - totals.sold} available`,
    },
    {
      label: "Checked in",
      value: `${totals.checkedIn} / ${totals.sold}`,
      icon: Users,
      caption: `${totals.sold - totals.checkedIn} not checked in`,
    },
    {
      label: "Refunds",
      value: ticketCurrency(totals.refunds),
      icon: RotateCcw,
      caption: `${totals.refunded} refunded tickets`,
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map(({ label, value, icon: Icon, caption }) => (
        <Card key={label} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs text-muted-foreground">{label}</p>
            <Icon className="size-5 shrink-0 text-brand" />
          </div>
          <p className="mt-3 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            {available ? value : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {available ? caption : "Not connected"}
          </p>
        </Card>
      ))}
    </div>
  );
}
