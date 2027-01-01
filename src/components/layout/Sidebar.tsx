"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ChartNoAxesCombined,
  ChevronRight,
  LayoutDashboard,
  CalendarDays,
  Ticket,
  CreditCard,
  Settings,
  Users,
  Globe,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/class-names";
import { clientUrl, marketingUrl } from "@/config/auth";

const main = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/event-claims", label: "Claim Events", icon: CalendarDays },
  { href: "/ticketing", label: "Ticketing", icon: Ticket },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
];
const manage = [
  { href: "/payments", label: "Purchase history", icon: CreditCard },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];
export function Sidebar({
  onNavigate,
  onClose,
  preview,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
  preview: boolean;
}) {
  const pathname = usePathname();
  function nav(items: typeof main) {
    return items.map(({ href, label, icon: Icon }) => {
      if (href === "/ticketing")
        return (
          <span
            key={href}
            aria-disabled="true"
            className="flex h-11 cursor-not-allowed items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium text-muted-foreground opacity-70"
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} />
            <span className="flex-1">{label}</span>
            <span className="text-[10px]">Coming soon</span>
          </span>
        );
      const active =
        href === "/"
          ? pathname === "/"
          : pathname === href || pathname.startsWith(href + "/");
      return (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-11 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium transition-colors",
            active
              ? "bg-brand-soft text-brand"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} />
          <span className="flex-1">{label}</span>
          {active && <ChevronRight className="h-4 w-4" />}
        </Link>
      );
    });
  }
  return (
    <aside className="flex h-full w-[246px] shrink-0 flex-col border-r border-border bg-card">
      <div className="flex h-[74px] items-center justify-between gap-3 border-b border-border px-5">
        <Link href="/" onClick={onNavigate} className="leading-none">
          <div className="text-[23px] font-bold tracking-[-0.075em] text-brand">
            geaux337<span className="text-ember">.</span>
          </div>
          <div className="mt-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
            Organizer
          </div>
        </Link>
        {onClose && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <div className="px-3 py-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-semibold text-brand">
            G
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">
              Organizer workspace
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {preview ? "Development preview" : "Authenticated workspace"}
            </p>
          </div>
        </div>
      </div>
      <nav
        className="flex-1 overflow-y-auto px-3"
        aria-label="Workspace navigation"
      >
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Workspace
        </p>
        <div className="space-y-1">{nav(main)}</div>
        <p className="mt-7 px-3 pb-2 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Organization
        </p>
        <div className="space-y-1">{nav(manage)}</div>
      </nav>
      <div className="border-t border-border p-3">
        <a
          href={marketingUrl}
          className="flex h-11 items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft"
        >
          <Globe className="h-4 w-4" />
          geaux337.com
        </a>
        <a
          href={clientUrl}
          className="flex h-11 items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-brand hover:bg-brand-soft"
        >
          <Smartphone className="h-4 w-4" />
          View App
        </a>
      </div>
    </aside>
  );
}
