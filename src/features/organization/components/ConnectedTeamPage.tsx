"use client";
import { useAuth, useUser } from "@clerk/nextjs";
import { TeamPage } from "./TeamPage";

export function ConnectedTeamPage() {
  const { getToken, sessionId, isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  if (!isLoaded)
    return <p className="text-sm text-muted-foreground">Loading team…</p>;
  if (!isSignedIn || !sessionId)
    return (
      <p className="text-sm text-muted-foreground">
        Sign in to manage your team.
      </p>
    );
  return (
    <TeamPage
      key={sessionId}
      getToken={getToken}
      ownerName={user?.fullName || user?.username || "Owner"}
    />
  );
}
