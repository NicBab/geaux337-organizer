import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { clerkConfigured, clientUrl } from "@/config/auth";
import type { PortalAccess } from "../api/portal-access";

export function PortalAccessNotice({ status }: { status: PortalAccess }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-5">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">
          {status === "denied"
            ? "Access not authorized"
            : "Authentication unavailable"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {status === "denied"
            ? "This account does not have access to this portal."
            : "Check the Clerk and Geaux337 server configuration, then try again."}
        </p>
        <Link
          href={clientUrl + "/profile"}
          className="block font-semibold text-brand"
        >
          Return to Geaux337
        </Link>
        {clerkConfigured && <UserButton />}
      </div>
    </main>
  );
}
