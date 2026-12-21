"use client";
import { UserButton } from "@clerk/nextjs";
import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeMenu } from "./ThemeMenu";
import { buttonClass } from "@/components/ui/Button";
const titles: Record<string, string> = {
  "/": "Dashboard",
  "/events": "Events",
  "/ticketing": "Ticketing",
  "/calendar": "Calendar",
  "/analytics": "Analytics",
  "/team": "Team",
  "/settings": "Settings",
};
export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const title =
    titles[pathname] ??
    (pathname.startsWith("/events/") ? "Events" : "Organizer");
  return (
    <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-xl sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <p className="truncate text-[15px] font-semibold">{title}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ThemeMenu />
        <UserButton />
        {!pathname.startsWith("/events/") && (
          <Link href="/events/new" className={buttonClass("primary")}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create event</span>
            <span className="sm:hidden">New</span>
          </Link>
        )}
        <Link
          href="/settings"
          aria-label="Organization settings"
          className="hidden size-10 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand sm:grid"
        >
          G
        </Link>
      </div>
    </header>
  );
}
