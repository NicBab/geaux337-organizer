import "server-only";
import { auth } from "@clerk/nextjs/server";
import { apiUrl, clerkConfigured } from "@/config/auth";
import { listMemberships } from "@/features/organization/api/organizations";
import type { OrganizationMembership } from "@/features/organization/organization.types";

export type PortalAccess = "allowed" | "signed-out" | "denied" | "unavailable";

export async function portalAccess(
  role: "organizer" | "admin",
): Promise<PortalAccess> {
  if (!clerkConfigured) return "unavailable";
  const { userId, getToken } = await auth();
  if (!userId) return "signed-out";
  try {
    const token = await getToken();
    if (!token) return "signed-out";
    const response = await fetch(apiUrl + "/api/v1/organizers/access", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return "unavailable";
    const access = (await response.json()) as {
      platformAdmin?: boolean;
      organizerStatus?: string;
    };
    if (role === "admin")
      return access.platformAdmin === true ? "allowed" : "denied";
    if (access.organizerStatus !== "ACTIVE") return "denied";
    const { organizations } = await listMemberships(token);
    return organizations.some(
      (org) =>
        org.role === "OWNER" && org.permissions.includes("members:manage"),
    )
      ? "allowed"
      : "denied";
  } catch {
    return "unavailable";
  }
}

type StaffAccess =
  | {
      status: "allowed";
      sessionId: string;
      organizations: OrganizationMembership[];
    }
  | { status: Exclude<PortalAccess, "allowed"> };

export async function staffAccess(): Promise<StaffAccess> {
  if (!clerkConfigured) return { status: "unavailable" };
  const { userId, sessionId, getToken } = await auth();
  if (!userId || !sessionId) return { status: "signed-out" };
  try {
    const token = await getToken();
    if (!token) return { status: "signed-out" };
    const { organizations } = await listMemberships(token);
    const authorized = organizations.filter((org) =>
      org.permissions.includes("tickets:scan"),
    );
    return authorized.length
      ? { status: "allowed", sessionId, organizations: authorized }
      : { status: "denied" };
  } catch {
    return { status: "unavailable" };
  }
}
