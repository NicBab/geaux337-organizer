import { Building2, CreditCard, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
export function SettingsPage() {
  return (
    <>
      <PageHeading
        title="Settings"
        description="Organization profile, account and future payout settings."
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <Card className="p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <Building2 className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold">Organization profile</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Manage public organizer information.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <Label htmlFor="business-name">Business name</Label>
              <Input
                id="business-name"
                className="mt-2 h-11 rounded-xl bg-background"
                placeholder="Organization name"
              />
            </div>
            <div>
              <Label htmlFor="business-email">Contact email</Label>
              <Input
                id="business-email"
                type="email"
                className="mt-2 h-11 rounded-xl bg-background"
                placeholder="hello@example.com"
              />
            </div>
            <div>
              <Label htmlFor="business-site">Website</Label>
              <Input
                id="business-site"
                type="url"
                className="mt-2 h-11 rounded-xl bg-background"
                placeholder="https://…"
              />
            </div>
            <div>
              <Label htmlFor="business-description">Description</Label>
              <Textarea
                id="business-description"
                className="mt-2 min-h-24 rounded-xl bg-background"
                placeholder="Tell attendees about your organization…"
              />
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Profile saving will be enabled when the backend is connected.
          </p>
          <Button className="mt-4" disabled>
            Save changes
          </Button>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <CreditCard className="size-6 text-brand" />
            <h2 className="mt-3 text-base font-semibold">Payouts</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Stripe Connect onboarding will be available with native ticket
              sales. For launch, use your existing ticket provider.
            </p>
            <Button className="mt-5 w-full" disabled variant="outline">
              Connect Stripe — future release
            </Button>
          </Card>
          <Card className="p-5">
            <ShieldCheck className="size-6 text-brand" />
            <h2 className="mt-3 text-base font-semibold">
              Account &amp; security
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Clerk will manage sign-in, connected social providers and session
              security.
            </p>
            <Link
              href="/login"
              className={`${buttonClass("outline")} mt-5 w-full`}
            >
              Authentication preview
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
