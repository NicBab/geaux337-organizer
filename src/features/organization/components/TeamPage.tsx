import { ShieldCheck, CalendarDays, Eye, Users, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
const roles = [
  {
    name: "Owner",
    icon: ShieldCheck,
    description:
      "Manage organization settings, members, event access and future payout configuration.",
  },
  {
    name: "Event manager",
    icon: CalendarDays,
    description: "Create and manage assigned organization events.",
  },
  {
    name: "Viewer",
    icon: Eye,
    description: "Read permitted event data and engagement metrics.",
  },
];
export function TeamPage() {
  return (
    <>
      <PageHeading
        title="Team"
        description="Manage organization members and permissions."
        actions={
          <Button disabled>
            <UserPlus className="size-4" />
            Invite member
          </Button>
        }
      />
      <Card>
        <div className="border-b border-border p-5">
          <h2 className="text-base font-semibold">Members</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Clerk and backend membership integration are required.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
            <Users className="size-6" />
          </span>
          <p className="mt-4 text-sm font-semibold">Team data not connected</p>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
            Member invitation, role changes, and authorization are deferred to
            the security and backend implementation batch.
          </p>
        </div>
      </Card>
      <h2 className="mb-3 mt-7 text-base font-semibold">
        Proposed organization roles
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {roles.map(({ name, icon: Icon, description }) => (
          <Card key={name} className="p-5">
            <Icon className="size-5 text-brand" />
            <p className="mt-3 text-sm font-semibold">{name}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
