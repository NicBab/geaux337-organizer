"use client";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PortalAccessNotice } from "@/features/auth/components/PortalAccessNotice";
import type { StaffCatalog } from "../tickets.types";
import { StaffCheckInPage } from "./StaffCheckInPage";

export function ConnectedStaffCheckInPage({
  catalog,
  authorizedSessionId,
}: {
  catalog: StaffCatalog;
  authorizedSessionId: string;
}) {
  const { sessionId, isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!isLoaded || sessionId !== authorizedSessionId) return;
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [authorizedSessionId, isLoaded, router, sessionId]);
  if (!isLoaded)
    return (
      <p className="p-5 text-sm text-muted-foreground">Loading staff access…</p>
    );
  if (!isSignedIn || sessionId !== authorizedSessionId)
    return <PortalAccessNotice status="denied" />;
  return (
    <StaffCheckInPage
      key={
        authorizedSessionId +
        ":" +
        catalog.organizations.map((org) => org.id + ":" + org.name).join("|")
      }
      catalog={catalog}
    />
  );
}
