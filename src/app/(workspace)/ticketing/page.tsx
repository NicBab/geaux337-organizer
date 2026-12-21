import { getSalesCatalog } from "@/features/tickets/api/ticket-catalog";
import { TicketSalesPage } from "@/features/tickets/components/TicketSalesPage";
export const metadata = { title: "Ticketing" };
export default async function Page() {
  return <TicketSalesPage catalog={await getSalesCatalog()} />;
}
