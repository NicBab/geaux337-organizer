"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDays,
  addMonths,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { chicagoDay, formatLongDay, formatTime } from "@/lib/dates";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/class-names";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { EventStatusBadge } from "./EventStatusBadge";
export function EventCalendar() {
  const { events, loading, error, unavailable } = useEventCatalog();
  const [month, setMonth] = useState<Date>(() => startOfMonth(chicagoDay()));
  const [selected, setSelected] = useState(() =>
    format(chicagoDay(), "yyyy-MM-dd"),
  );
  const today = format(chicagoDay(), "yyyy-MM-dd");
  const calendarStart = startOfWeek(startOfMonth(month));
  const days = Array.from({ length: 42 }, (_, i) => addDays(calendarStart, i));
  const groups = useMemo(() => {
    const result = new Map<string, typeof events>();
    for (const e of events)
      if (e.start_time && e.status !== "cancelled" && e.status !== "rejected") {
        const slots = e.schedule?.length
          ? e.schedule
          : [{ startsAt: e.start_time, endsAt: e.end_time }];
        for (const slot of slots) {
          const key = format(chicagoDay(slot.startsAt), "yyyy-MM-dd");
          const dayEvents = result.get(key) ?? [];
          if (!dayEvents.some((event) => event.id === e.id))
            result.set(key, [...dayEvents, e]);
        }
      }
    return result;
  }, [events]);
  const selectedEvents = groups.get(selected) ?? [];
  return (
    <>
      <PageHeading
        title="Calendar"
        description="View your scheduled events by date in Central time."
      />
      {unavailable && (
        <p className="mb-4 text-sm text-muted-foreground">
          {loading ? "Loading events…" : error}
        </p>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <h2 className="text-[17px] font-semibold">
              {format(month, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                className="min-h-9 px-2.5"
                aria-label="Previous month"
                onClick={() => setMonth((value) => addMonths(value, -1))}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="min-h-9 px-3"
                onClick={() => {
                  setMonth(startOfMonth(chicagoDay()));
                  setSelected(today);
                }}
              >
                Today
              </Button>
              <Button
                variant="outline"
                className="min-h-9 px-2.5"
                aria-label="Next month"
                onClick={() => setMonth((value) => addMonths(value, 1))}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-7 border-y border-border bg-muted/40">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span
                key={day}
                className="px-1 py-2.5 text-center text-[11px] font-medium text-muted-foreground"
              >
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const inMonth = day.getMonth() === month.getMonth();
              const dayEvents = groups.get(key) ?? [];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-label={`${format(day, "MMMM d, yyyy")}, ${dayEvents.length} events`}
                  aria-pressed={selected === key}
                  className={cn(
                    "relative flex min-h-[66px] min-w-0 flex-col items-start gap-1 border-r border-b border-border p-1.5 text-left sm:min-h-[112px] sm:p-2.5",
                    inMonth ? "bg-card" : "bg-muted/25 text-muted-foreground",
                    selected === key && "ring-2 ring-inset ring-brand",
                    selected !== key && "hover:bg-muted/50",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full text-xs font-medium",
                      key === today ? "bg-primary text-primary-foreground" : "",
                    )}
                  >
                    {day.getDate()}
                  </span>
                  {dayEvents.slice(0, 2).map((e) => (
                    <span
                      key={e.id}
                      className="w-full truncate rounded-md bg-brand-soft px-1.5 py-1 text-[10px] font-medium text-brand"
                    >
                      <span className="hidden sm:inline">{e.title}</span>
                      <span className="sm:hidden">• Event</span>
                    </span>
                  ))}
                  {dayEvents.length > 2 && (
                    <span className="px-1 text-[10px] text-muted-foreground">
                      +{dayEvents.length - 2} more
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-5 text-brand" />
            <h2 className="text-base font-semibold">
              {formatLongDay(`${selected}T12:00:00-06:00`)}
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {selectedEvents.length} scheduled event
            {selectedEvents.length !== 1 ? "s" : ""}
          </p>
          <div className="mt-5 space-y-3">
            {selectedEvents.length ? (
              selectedEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/events/${event.id}`}
                  className="block rounded-xl border border-border p-3 hover:bg-muted"
                >
                  <p className="text-xs font-medium text-brand">
                    {event.schedule?.length
                      ? event.schedule
                          .filter(
                            (slot) =>
                              format(
                                chicagoDay(slot.startsAt),
                                "yyyy-MM-dd",
                              ) === selected,
                          )
                          .map(
                            (slot) =>
                              formatTime(slot.startsAt) +
                              " – " +
                              formatTime(slot.endsAt),
                          )
                          .join(" · ")
                      : formatTime(event.start_time)}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{event.title}</p>
                  <p className="mb-2 mt-1 text-xs text-muted-foreground">
                    {event.venue_name}
                  </p>
                  <EventStatusBadge status={event.status} />
                </Link>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-border py-9 text-center text-xs text-muted-foreground">
                No events scheduled for this day.
              </p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
