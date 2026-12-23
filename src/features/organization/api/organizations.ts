import { apiUrl } from "@/config/auth";
import type {
  InviteInput,
  OrganizationMembership,
  StaffInvitation,
  StaffRoster,
} from "../organization.types";

async function request<T>(
  token: string | null,
  path: string,
  body?: object,
): Promise<T> {
  if (!token) throw new Error("Please sign in first.");
  const response = await fetch(apiUrl + "/api/v1/organizations/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: "Bearer " + token,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const result: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(
      result.error ?? "Organization access is temporarily unavailable.",
    );
  }
  return response.json() as Promise<T>;
}

export const listMemberships = (token: string | null) =>
  request<{ organizations: OrganizationMembership[] }>(token, "me");

export const getRoster = (token: string | null, organizationId: string) =>
  request<StaffRoster>(token, encodeURIComponent(organizationId) + "/staff");

export const inviteStaff = (
  token: string | null,
  organizationId: string,
  input: InviteInput,
) =>
  request<{ invitation: StaffInvitation; smsAccepted: boolean }>(
    token,
    encodeURIComponent(organizationId) + "/invitations",
    input,
  );

export const cancelInvitation = (
  token: string | null,
  organizationId: string,
  id: string,
) =>
  request<{ canceled: true }>(
    token,
    encodeURIComponent(organizationId) +
      "/invitations/" +
      encodeURIComponent(id) +
      "/cancel",
    {},
  );

export const revokeMembership = (
  token: string | null,
  organizationId: string,
  userId: string,
) =>
  request<{ revoked: true }>(
    token,
    encodeURIComponent(organizationId) +
      "/staff/" +
      encodeURIComponent(userId) +
      "/revoke",
    {},
  );
