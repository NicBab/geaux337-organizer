"use client";
import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, ScanLine, Users, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { TeamCatalog } from "../organization.types";
import { InviteMemberModal } from "./InviteMemberModal";

export function TeamPage({ catalog }: { catalog: TeamCatalog }) {
  const [members, setMembers] = useState(catalog.members);
  const [inviting, setInviting] = useState(false);
  const [notice, setNotice] = useState("");
  const canPreview = catalog.preview && !catalog.unavailable;
  function invite(phone: string, name: string) {
    if (!canPreview) return "Team management is unavailable.";
    if (
      members.some(
        (member) => member.phone === phone && member.status !== "revoked",
      )
    )
      return "This phone number already has an active or pending membership.";
    setMembers((previous) => [
      ...previous,
      {
        id: `preview-${crypto.randomUUID()}`,
        name,
        phone,
        role: "staff",
        status: "invited",
      },
    ]);
    setNotice("Preview invitation added. No SMS was sent.");
    return undefined;
  }
  function revoke(id: string) {
    if (
      !canPreview ||
      !window.confirm("Revoke this preview staff membership or invitation?")
    )
      return;
    setMembers((previous) =>
      previous.map((member) =>
        member.id === id && member.role === "staff"
          ? { ...member, status: "revoked" }
          : member,
      ),
    );
    setNotice("Preview membership revoked. No live access changed.");
  }
  return (
    <>
      <PageHeading
        title="Team"
        description="Manage staff membership and ticket check-in permissions."
        actions={
          <>
            {canPreview && (
              <Link href="/staff" className={buttonClass("outline")}>
                <ScanLine className="size-4" /> Preview staff dashboard
              </Link>
            )}
            <Button disabled={!canPreview} onClick={() => setInviting(true)}>
              <UserPlus className="size-4" /> Invite member
            </Button>
          </>
        }
      />
      <Card>
        <div className="border-b border-border p-5">
          <h2 className="text-base font-semibold">Members</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {canPreview
              ? "Sample organization · invitations and revocations stay in this browser view."
              : "Team membership and SMS invitations require the backend."}
          </p>
        </div>
        {members.length ? (
          <ul className="divide-y divide-border">
            {members.map((member) => (
              <li
                key={member.id}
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
                    {member.role === "owner" ? "Owner" : "Event staff"}
                    {member.phone ? ` · ${member.phone}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${member.status === "active" ? "bg-bayou/10 text-bayou" : member.status === "invited" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-muted text-muted-foreground"}`}
                >
                  {member.status}
                </span>
                {member.role === "staff" && member.status !== "revoked" && (
                  <Button
                    disabled={!canPreview}
                    variant="ghost"
                    className="col-start-2 col-end-4 justify-self-start text-destructive sm:col-auto sm:justify-self-end"
                    onClick={() => revoke(member.id)}
                  >
                    {member.status === "invited"
                      ? "Cancel invitation"
                      : "Remove"}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <Users className="size-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold">
              Team data not connected
            </p>
          </div>
        )}
        {notice && (
          <p
            role="status"
            className="border-t border-border p-4 text-sm text-muted-foreground"
          >
            {notice}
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
          onClose={() => setInviting(false)}
          onInvite={invite}
        />
      )}
    </>
  );
}
