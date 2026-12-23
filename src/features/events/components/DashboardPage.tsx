"use client";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Ticket,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { EventMetrics } from "./EventMetrics";
import { EventTable } from "./EventTable";
import { chicagoDay } from "@/lib/dates";
export function DashboardPage() {
  const { events, unavailable, loading, error, refresh, busy } =
    useEventCatalog();
  const upcoming = events
    .filter(
      (e) =>
        e.start_time &&
        new Date(e.start_time) >= chicagoDay() &&
        e.status === "published",
    )
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
    .slice(0, 4);
  const top = [...events]
    .filter((e) => (e.views ?? 0) > 0)
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .slice(0, 3);
  const max = Math.max(1, ...top.map((e) => e.views ?? 0));
  const draft = events.filter((e) => e.status === "draft").length;
  const rejected = events.filter((e) => e.status === "rejected").length;
  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Keep track of your listings, upcoming events and audience engagement."
        actions={
          <Button
            variant="outline"
            onClick={refresh}
            disabled={loading || busy}
          >
            <RefreshCw className="size-4" /> Refresh
          </Button>
        }
      />
      {unavailable && (
        <p className="mb-4 text-sm text-muted-foreground">
          {loading ? "Loading events…" : error}
        </p>
      )}
      <EventMetrics events={events} unavailable={unavailable} />
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 p-5">
            <div>
              <h2 className="text-base font-semibold">Upcoming events</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your next scheduled listings.
              </p>
            </div>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
            >
              Calendar <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <EventTable events={upcoming} compact />
          <div className="border-t border-border px-5 py-3.5">
            <Link
              href="/events"
              className="flex items-center justify-between text-xs font-semibold text-brand"
            >
              View all events
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Top performing events</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                All-time event detail views
              </p>
            </div>
            <Link
              href="/analytics"
              aria-label="View analytics"
              className="grid size-8 place-items-center rounded-lg text-brand hover:bg-brand-soft"
            >
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-6 space-y-5">
            {top.length ? (
              top.map((e) => (
                <div key={e.id}>
                  <div className="flex justify-between gap-2 text-xs">
                    <Link
                      href={`/events/${e.id}`}
                      className="font-medium hover:text-brand"
                    >
                      {e.title}
                    </Link>
                    <span className="font-semibold tabular">
                      {e.views?.toLocaleString("en-US") ?? "—"}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${((e.views ?? 0) / max) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No engagement data to display.
              </p>
            )}
          </div>
        </Card>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <Clock className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold">Listing workflow</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Finish drafts, publish directly and monitor moderated listings.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl border border-border p-3">
            <span className="text-sm text-muted-foreground">Drafts</span>
            <span className="font-semibold">{unavailable ? "—" : draft}</span>
          </div>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-border p-3">
            <span className="text-sm text-muted-foreground">Rejected</span>
            <span className="font-semibold">
              {unavailable ? "—" : rejected}
            </span>
          </div>
          <Link
            href="/events"
            className={`${buttonClass("outline")} mt-4 w-full`}
          >
            Manage listings
            <ArrowRight className="size-4" />
          </Link>
        </Card>
        <Card className="relative overflow-hidden p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-bayou/10 text-bayou">
              <Ticket className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold">
                Create your next event
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Publish an event discovery listing with your existing ticketing
                website or free entry.
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-3 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-bayou" />
              Add event details and a cover image
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 text-bayou" />
              Choose your dates and location
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-bayou" />
              Choose your ticketing method
            </p>
          </div>
          <Link href="/events/new" className={`${buttonClass()} mt-5 w-full`}>
            <Plus className="size-4" />
            Create event
          </Link>
        </Card>
      </div>
    </>
  );
}
