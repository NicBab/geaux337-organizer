"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ScanLine,
  Users,
  UserPlus,
  RefreshCw,
} from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import { useTeamManagement } from "../hooks/useTeamManagement";
import type { StaffInvitation } from "../organization.types";
import { InviteMemberModal } from "./InviteMemberModal";

export function TeamPage({
  getToken,
  ownerName,
}: {
  getToken: () => Promise<string | null>;
  ownerName: string;
}) {
  const team = useTeamManagement(getToken);
  const [inviting, setInviting] = useState<{
    organizationId: string;
    invitation?: StaffInvitation;
  } | null>(null);
  const [notice, setNotice] = useState<{
    organizationId: string;
    message: string;
    error?: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const organizationId = team.organization?.id;
  const canManage = Boolean(organizationId && team.roster && !busy);
  async function remove(id: string, invitation: boolean) {
    if (
      !organizationId ||
      busy ||
      !window.confirm(
        invitation
          ? "Cancel this staff invitation?"
          : "Remove this staff member from this organization?",
      )
    )
      return;
    setBusy(true);
    try {
      if (invitation) await team.cancel(organizationId, id);
      else await team.revoke(organizationId, id);
      setNotice({
        organizationId,
        message: invitation ? "Invitation canceled." : "Staff access revoked.",
      });
    } catch (error) {
      setNotice({
        organizationId,
        message:
          error instanceof Error ? error.message : "Unable to update team.",
        error: true,
      });
      team.refresh();
    } finally {
      setBusy(false);
    }
  }
  const rows = [
    ...(team.roster?.members ?? []).map((member) => ({
      id: member.userId,
      key: "member:" + member.userId,
      name:
        member.role === "OWNER"
          ? ownerName
          : member.displayName || "Event staff",
      phone: member.invitedPhone,
      role: member.role === "OWNER" ? "Owner" : "Event staff",
      status: member.status === "ACTIVE" ? "active" : "revoked",
      remove: member.role === "STAFF" && member.status === "ACTIVE",
      invitation: undefined,
    })),
    ...(team.roster?.invitations ?? []).map((invitation) => ({
      id: invitation.id,
      key: "invite:" + invitation.id,
      name: invitation.displayName,
      phone: invitation.phone,
      role: "Event staff",
      status:
        invitation.status === "PENDING"
          ? "invited"
          : invitation.status.toLowerCase(),
      remove:
        invitation.status === "PENDING" || invitation.status === "EXPIRED",
      invitation,
    })),
  ];
  return (
    <>
      <PageHeading
        title="Team"
        description="Manage staff membership and ticket check-in permissions."
        actions={
          <>
            <Link
              href="/staff"
              prefetch={false}
              className={buttonClass("outline")}
            >
              <ScanLine className="size-4" /> Staff dashboard
            </Link>
            <Button
              variant="outline"
              disabled={team.loading || busy}
              onClick={team.refresh}
            >
              <RefreshCw className="size-4" /> Refresh
            </Button>
            <Button
              disabled={!canManage}
              onClick={() => organizationId && setInviting({ organizationId })}
            >
              <UserPlus className="size-4" /> Invite member
            </Button>
          </>
        }
      />
      <Card>
        <div className="border-b border-border p-5">
          <h2 className="text-base font-semibold">Members</h2>
          {team.organization &&
            (team.owners.length > 1 ? (
              <div className="mt-3 max-w-sm">
                <Label htmlFor="team-organization">Organization</Label>
                <Select
                  id="team-organization"
                  className="mt-2"
                  value={organizationId}
                  disabled={busy || Boolean(inviting)}
                  onChange={(event) => {
                    team.select(event.target.value);
                    setNotice(null);
                  }}
                >
                  {team.owners.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                {team.organization.name}
              </p>
            ))}
        </div>
        {team.loading ? (
          <p className="p-5 text-sm text-muted-foreground" role="status">
            Loading team…
          </p>
        ) : team.error ? (
          <div className="p-5">
            <p role="alert" className="text-sm text-destructive">
              {team.error}
            </p>
            <Button variant="outline" className="mt-3" onClick={team.refresh}>
              Try again
            </Button>
          </div>
        ) : rows.length ? (
          <ul className="divide-y divide-border">
            {rows.map((member) => (
              <li
                key={member.key}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:px-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                  {member.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold">
                    {member.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {member.role}
                    {member.phone ? ` · ${member.phone}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${member.status === "active" ? "bg-bayou/10 text-bayou" : member.status === "invited" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground"}`}
                >
                  {member.status}
                </span>
                {(member.remove || member.invitation) && (
                  <div className="col-start-2 col-end-4 flex flex-wrap gap-1 sm:col-auto sm:justify-self-end">
                    {member.invitation && (
                      <Button
                        variant="ghost"
                        disabled={!canManage}
                        onClick={() =>
                          organizationId &&
                          setInviting({
                            organizationId,
                            invitation: member.invitation,
                          })
                        }
                      >
                        Resend
                      </Button>
                    )}
                    {member.remove && (
                      <Button
                        disabled={!canManage}
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          void remove(member.id, !!member.invitation)
                        }
                      >
                        {member.invitation ? "Cancel invitation" : "Remove"}
                      </Button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <Users className="size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold">No team members</p>
          </div>
        )}
        {notice &&
          (notice.organizationId === organizationId || team.loading) && (
            <p
              role={notice.error ? "alert" : "status"}
              className={`border-t border-border p-4 text-sm ${notice.error ? "text-destructive" : "text-muted-foreground"}`}
            >
              {notice.message}
            </p>
          )}
      </Card>
      <h2 className="mb-3 mt-7 text-base font-semibold">Organization roles</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <Card className="p-5">
          <ShieldCheck className="size-5 text-brand" />
          <p className="mt-3 text-sm font-semibold">Owner</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Manage events, staff, promotions, ticket sales and payout settings.
          </p>
        </Card>
        <Card className="p-5">
          <ScanLine className="size-5 text-brand" />
          <p className="mt-3 text-sm font-semibold">Event staff</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            View event and attendance information and scan tickets for the
            selected organization only.
          </p>
        </Card>
      </div>
      {inviting && (
        <InviteMemberModal
          key={
            inviting.organizationId + ":" + (inviting.invitation?.id ?? "new")
          }
          initialPhone={inviting.invitation?.phone}
          initialName={inviting.invitation?.displayName}
          onClose={() => setInviting(null)}
          onInvite={async (input) => {
            const result = await team.invite(inviting.organizationId, input);
            setNotice({
              organizationId: inviting.organizationId,
              message: result.smsAccepted
                ? "Invitation saved. SMS accepted for delivery."
                : "Invitation saved, but SMS delivery could not be initiated. The recipient can still accept it from Profile.",
            });
          }}
        />
      )}
    </>
  );
}
