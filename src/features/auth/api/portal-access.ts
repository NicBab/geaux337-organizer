import "server-only";
import { auth } from "@clerk/nextjs/server";
import { apiUrl, clerkConfigured } from "@/config/auth";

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
    return (
      role === "admin"
        ? access.platformAdmin === true
        : access.organizerStatus === "ACTIVE"
    )
      ? "allowed"
      : "denied";
  } catch {
    return "unavailable";
  }
}
