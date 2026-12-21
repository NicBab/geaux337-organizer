import { notFound, redirect } from "next/navigation";
import { clientUrl } from "@/config/auth";
import { portalAccess } from "@/features/auth/api/portal-access";
import { PortalAccessNotice } from "@/features/auth/components/PortalAccessNotice";
import { getStaffCatalog } from "@/features/tickets/api/ticket-catalog";
import { StaffCheckInPage } from "@/features/tickets/components/StaffCheckInPage";
export const metadata = { title: "Staff check-in preview" };
export default async function Page() {
  // This is an owner-authorized UI preview, not live staff access.
  if (process.env.NODE_ENV !== "development") notFound();
  const access = await portalAccess("organizer");
  if (access === "signed-out") redirect(clientUrl + "/login");
  if (access !== "allowed") return <PortalAccessNotice status={access} />;
  return <StaffCheckInPage catalog={await getStaffCatalog()} />;
}
