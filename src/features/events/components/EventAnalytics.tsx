"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  Heart,
  MousePointerClick,
  RefreshCw,
} from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { EventMetrics } from "./EventMetrics";
export function EventAnalytics() {
  const { events, unavailable, refresh, loading, busy, error } =
    useEventCatalog();
  const [metric, setMetric] = useState<"views" | "saves" | "ticket_clicks">(
    "views",
  );
  const filtered = [...events]
    .filter((e) => (e[metric] ?? 0) > 0)
    .sort((a, b) => (b[metric] ?? 0) - (a[metric] ?? 0));
  const max = Math.max(1, ...filtered.map((e) => e[metric] ?? 0));
  return (
    <>
      <PageHeading
        title="Analytics"
        description="Understand event discovery engagement and ticket-site interest."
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
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          {loading ? "Loading analytics…" : (error ?? "Analytics unavailable.")}
        </p>
      )}
      <EventMetrics events={events} unavailable={unavailable} analytics />
      <Card className="mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Engagement by event</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              All-time engagement, including past events.
            </p>
          </div>
          <Select
            aria-label="Choose metric"
            value={metric}
            onChange={(e) => {
              if (
                e.target.value === "views" ||
                e.target.value === "saves" ||
                e.target.value === "ticket_clicks"
              )
                setMetric(e.target.value);
            }}
          >
            <option value="views">Event views</option>
            <option value="saves">Event saves</option>
            <option value="ticket_clicks">Ticket link clicks</option>
          </Select>
        </div>
        <div className="mt-7 space-y-5">
          {filtered.length ? (
            filtered.map((event) => (
              <div key={event.id}>
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={`/events/${event.id}`}
                    className="flex items-center gap-1.5 text-sm font-medium hover:text-brand"
                  >
                    {event.title}
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                  </Link>
                  <span className="text-sm font-semibold tabular">
                    {event[metric]?.toLocaleString("en-US") ?? "—"}
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${((event[metric] ?? 0) / max) * 100}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No metrics to display.
            </p>
          )}
        </div>
      </Card>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {[
          {
            icon: Eye,
            title: "Event views",
            desc: "Visits to event detail listings.",
          },
          {
            icon: Heart,
            title: "Event saves",
            desc: "Successful save actions, including repeat saves after removal.",
          },
          {
            icon: MousePointerClick,
            title: "Ticket link clicks",
            desc: "Outbound clicks to an external ticket website. Not confirmed sales.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <Card className="p-4" key={title}>
            <Icon className="size-5 text-brand" />
            <p className="mt-2 text-sm font-semibold">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {desc}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
