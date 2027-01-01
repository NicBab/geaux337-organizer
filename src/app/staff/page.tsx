import { redirect } from "next/navigation";
import { clientUrl } from "@/config/auth";
import { staffAccess } from "@/features/auth/api/portal-access";
import { PortalAccessNotice } from "@/features/auth/components/PortalAccessNotice";
import { TicketingComingSoon } from "@/features/tickets/components/TicketingComingSoon";
export const metadata = { title: "Staff check-in" };

export default async function Page() {
  const access = await staffAccess();
  if (access.status === "signed-out") redirect(clientUrl + "/login");
  if (access.status !== "allowed")
    return <PortalAccessNotice status={access.status} />;
  return (
    <main className="mx-auto max-w-3xl p-6">
      <TicketingComingSoon />
    </main>
  );
}
