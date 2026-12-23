"use client";
import { useEffect, useState } from "react";
import {
  cancelInvitation,
  getRoster,
  inviteStaff,
  listMemberships,
  revokeMembership,
} from "../api/organizations";
import type {
  InviteInput,
  OrganizationMembership,
  StaffRoster,
} from "../organization.types";

type Snapshot = {
  revision: number;
  selection: string;
  owners: OrganizationMembership[];
  organization?: OrganizationMembership;
  roster?: StaffRoster;
  error?: string;
};

export function useTeamManagement(getToken: () => Promise<string | null>) {
  const [selection, setSelection] = useState("");
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const refresh = () => setRevision((value) => value + 1);
  useEffect(() => {
    let canceled = false;
    void (async () => {
      try {
        const token = await getToken();
        const { organizations } = await listMemberships(token);
        const owners = organizations.filter(
          (org) =>
            org.role === "OWNER" && org.permissions.includes("members:manage"),
        );
        const organization =
          owners.find((org) => org.id === selection) ?? owners[0];
        if (!organization) {
          if (!canceled)
            setSnapshot({
              revision,
              selection,
              owners,
              error: "No active owner membership.",
            });
          return;
        }
        const roster = await getRoster(token, organization.id);
        if (!canceled)
          setSnapshot({ revision, selection, owners, organization, roster });
      } catch (error) {
        if (!canceled)
          setSnapshot({
            revision,
            selection,
            owners: [],
            error:
              error instanceof Error
                ? error.message
                : "Team access unavailable.",
          });
      }
    })();
    return () => {
      canceled = true;
    };
  }, [getToken, revision, selection]);
  useEffect(() => {
    function onFocus() {
      if (document.visibilityState === "visible")
        setRevision((value) => value + 1);
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const current =
    snapshot?.revision === revision && snapshot.selection === selection
      ? snapshot
      : null;
  const organizationId = current?.organization?.id;
  function requireOrganization(expectedOrganizationId: string) {
    if (!organizationId || organizationId !== expectedOrganizationId)
      throw new Error(
        "Organization access changed. Close this form and try again.",
      );
    return organizationId;
  }
  return {
    loading: !current,
    error: current?.error,
    owners: current?.owners ?? [],
    organization: current?.organization,
    roster: current?.roster,
    select: setSelection,
    refresh,
    async invite(expectedOrganizationId: string, input: InviteInput) {
      const id = requireOrganization(expectedOrganizationId);
      const result = await inviteStaff(await getToken(), id, input);
      refresh();
      return result;
    },
    async cancel(expectedOrganizationId: string, invitationId: string) {
      const id = requireOrganization(expectedOrganizationId);
      await cancelInvitation(await getToken(), id, invitationId);
      refresh();
    },
    async revoke(expectedOrganizationId: string, userId: string) {
      const id = requireOrganization(expectedOrganizationId);
      await revokeMembership(await getToken(), id, userId);
      refresh();
    },
  };
}
