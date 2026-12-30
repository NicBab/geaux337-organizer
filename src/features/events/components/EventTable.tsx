"use client";
import Link from "next/link";
import { promotionStatusLabel } from "../event-promotions";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Edit3,
  Copy,
} from "lucide-react";
import type { OrganizerEvent } from "../events.types";
import { EventStatusBadge } from "./EventStatusBadge";
import { MediaImage } from "@/components/ui/MediaImage";
import { formatShortDay, formatTime } from "@/lib/dates";
import { categoryLabel } from "../event-categories";
export function EventTable({
  events,
  compact = false,
  onDuplicate,
  duplicateDisabled = false,
}: {
  events: OrganizerEvent[];
  compact?: boolean;
  onDuplicate?: (event: OrganizerEvent) => void;
  duplicateDisabled?: boolean;
}) {
  const router = useRouter();
  return events.length === 0 ? (
    <div className="flex min-h-44 flex-col items-center justify-center p-6 text-center">
      <CalendarDays className="mb-3 h-7 w-7 text-muted-foreground" />
      <p className="text-sm font-semibold">No events to display</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Create an event or change your filters.
      </p>
    </div>
  ) : (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[610px] border-collapse text-left text-[13px]">
        <thead className="border-y border-border bg-muted/40 text-[11px] font-medium text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Event</th>
            <th className="px-3 py-3 font-medium">Date &amp; time</th>
            <th className="px-3 py-3 font-medium">Status</th>
            {!compact && (
              <>
                <th className="px-3 py-3 font-medium">Ticketing</th>
                <th className="px-3 py-3 text-right font-medium">Views</th>
              </>
            )}
            <th className="px-4 py-3 text-right font-medium">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {events.map((event) => (
            <tr
              key={event.id}
              onClick={() => router.push(`/events/${event.id}`)}
              className="cursor-pointer transition-colors hover:bg-muted/40"
            >
              <td className="px-4 py-3.5">
                <Link
                  href={`/events/${event.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-3"
                >
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <MediaImage
                      src={event.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="max-w-64 truncate font-semibold">
                      {event.title || "Untitled event"}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                      {event.categoryLabel ?? categoryLabel(event.category)} ·{" "}
                      {event.city}
                    </p>
                    {(event.promotionGrant ||
                      (event.promotion_plan &&
                        event.promotion_plan !== "standard")) && (
                      <p className="mt-0.5 text-[11.5px] font-medium text-brand">
                        {promotionStatusLabel(
                          event.promotion_plan,
                          event.promotionGrant,
                        )}
                      </p>
                    )}
                  </div>
                </Link>
              </td>
              <td className="whitespace-nowrap px-3 py-3.5">
                <p className="font-medium">
                  {event.start_time
                    ? formatShortDay(event.start_time)
                    : "Not scheduled"}
                </p>
                {event.start_time && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatTime(event.start_time)}
                  </p>
                )}
              </td>
              <td className="px-3 py-3.5">
                <EventStatusBadge status={event.status} />
              </td>
              {!compact && (
                <>
                  <td className="whitespace-nowrap px-3 py-3.5 text-muted-foreground">
                    {event.ticket_mode === "external" ? (
                      <span className="inline-flex items-center gap-1">
                        External <ArrowUpRight className="h-3 w-3" />
                      </span>
                    ) : event.ticket_mode === "native" ? (
                      "Native (future)"
                    ) : event.ticket_mode === "at_door" ? (
                      "At door"
                    ) : event.ticket_mode === "unknown" ? (
                      "Unconfirmed"
                    ) : (
                      "Free"
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-right tabular">
                    {event.views?.toLocaleString("en-US") ?? "—"}
                  </td>
                </>
              )}
              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                {onDuplicate && (
                  <button
                    type="button"
                    disabled={duplicateDisabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicate(event);
                    }}
                    aria-label={`Duplicate ${event.title}`}
                    className="mr-2 inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                  >
                    <Copy className="size-3.5" /> Duplicate
                  </button>
                )}
                <Link
                  href={`/events/${event.id}`}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${["draft", "published"].includes(event.status) ? "Edit" : "View"} ${event.title}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {compact ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <>
                      <Edit3 className="h-3.5 w-3.5" />
                      {["draft", "published"].includes(event.status)
                        ? "Edit"
                        : "View"}
                    </>
                  )}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
