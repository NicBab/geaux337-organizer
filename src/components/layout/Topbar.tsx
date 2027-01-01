"use client";
import { UserButton } from "@clerk/nextjs";
import { Menu, Plus, Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeMenu } from "./ThemeMenu";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/class-names";
const titles: Record<string, string> = {
  "/": "Dashboard",
  "/events": "Events",
  "/event-claims": "Claim Events",
  "/ticketing": "Ticketing",
  "/calendar": "Calendar",
  "/analytics": "Analytics",
  "/team": "Team",
  "/settings": "Settings",
  "/payments": "Purchase history",
};
export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const title =
    titles[pathname] ??
    (pathname.startsWith("/events/") ? "Events" : "Organizer");
  return (
    <header className="sticky top-0 z-30 flex h-[74px] min-w-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card hover:bg-muted lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <p className="min-w-0 truncate text-sm font-semibold sm:text-[15px]">
          {title}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {!pathname.startsWith("/events/") && (
          <Link
            href="/events/new"
            aria-label="Create event"
            title="Create event"
            className={cn(
              buttonClass("primary"),
              "h-9 min-h-0 shrink-0 gap-1.5 rounded-lg px-2.5 py-0 text-xs whitespace-nowrap sm:px-3",
            )}
          >
            <Plus className="size-4 shrink-0" />
            <span className="hidden sm:inline">Create event</span>
          </Link>
        )}
        <div
          aria-hidden="true"
          className="hidden h-6 w-px bg-border sm:block"
        />
        <ThemeMenu />
        <Link
          href="/settings"
          aria-label="Organization settings"
          title="Organization settings"
          className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Settings2 className="size-4" />
        </Link>
        <div className="flex size-9 shrink-0 items-center justify-center">
          <UserButton
            appearance={{
              elements: {
                rootBox: { width: "auto" },
                avatarBox: { width: "2rem", height: "2rem" },
              },
            }}
          />
        </div>
      </div>
    </header>
  );
}
