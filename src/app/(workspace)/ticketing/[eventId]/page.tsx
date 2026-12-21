import { notFound } from "next/navigation";
import { getSalesCatalog } from "@/features/tickets/api/ticket-catalog";
import { TicketSalesDetailPage } from "@/features/tickets/components/TicketSalesDetailPage";

export const metadata = { title: "Event ticket sales" };

export default async function Page({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const catalog = await getSalesCatalog();
  const event = catalog.events.find((record) => record.id === eventId);
  if (!event || catalog.unavailable) notFound();
  return (
    <TicketSalesDetailPage
      event={event}
      organizerName={catalog.organizerName}
    />
  );
}
