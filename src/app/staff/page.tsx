import { notFound, redirect } from "next/navigation";
import { clientUrl } from "@/config/auth";
import { portalAccess, staffAccess } from "@/features/auth/api/portal-access";
import { PortalAccessNotice } from "@/features/auth/components/PortalAccessNotice";
import { getStaffCatalog } from "@/features/tickets/api/ticket-catalog";
import { StaffCheckInPage } from "@/features/tickets/components/StaffCheckInPage";
import { ConnectedStaffCheckInPage } from "@/features/tickets/components/ConnectedStaffCheckInPage";
export const metadata = { title: "Staff check-in" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const { preview } = await searchParams;
  if (preview === "1") {
    if (process.env.NODE_ENV !== "development") notFound();
    const access = await portalAccess("organizer");
    if (access === "signed-out") redirect(clientUrl + "/login");
    if (access !== "allowed") return <PortalAccessNotice status={access} />;
    return <StaffCheckInPage catalog={await getStaffCatalog()} />;
  }
  const access = await staffAccess();
  if (access.status === "signed-out") redirect(clientUrl + "/login");
  if (access.status !== "allowed")
    return <PortalAccessNotice status={access.status} />;
  return (
    <ConnectedStaffCheckInPage
      authorizedSessionId={access.sessionId}
      catalog={{
        organizations: access.organizations.map(({ id, name }) => ({
          id,
          name,
          events: [],
        })),
        preview: false,
        unavailable: false,
      }}
    />
  );
}
