import { Ticket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/layout/PageHeading";
export function TicketingComingSoon() {
  return (
    <>
      <PageHeading
        title="Ticketing"
        description="Coming in a future release."
      />
      <Card className="p-6">
        <Ticket className="size-6 text-muted-foreground" />
        <h2 className="mt-3 text-base font-semibold">
          Native ticketing is not available during beta
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You can still publish events using external ticket links,
          pay-at-the-door admission, or free admission. In-app purchases,
          check-in and payouts will be available in a future release.
        </p>
      </Card>
    </>
  );
}
