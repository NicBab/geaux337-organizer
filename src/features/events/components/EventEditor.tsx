"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  CalendarDays,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MediaImage } from "@/components/ui/MediaImage";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { useEventForm } from "../hooks/useEventForm";
import { EventDetailsFields } from "./EventDetailsFields";
import { EventScheduleFields } from "./EventScheduleFields";
import { EventImageField } from "./EventImageField";
import { TicketModeFields } from "./TicketModeFields";
import { PromotionFields } from "./PromotionFields";
import { EventStatusBadge } from "./EventStatusBadge";
import type { OrganizerEvent } from "../events.types";
export function EventEditor({ eventId }: { eventId?: string }) {
  const { events, preview, unavailable } = useEventCatalog();
  const event = events.find((e) => e.id === eventId);
  if (eventId && !event)
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <h1 className="text-xl font-semibold">Event not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may belong to a previous preview session, or the backend is not
          connected.
        </p>
        <Link href="/events" className={`${buttonClass("outline")} mt-5`}>
          Back to events
        </Link>
      </div>
    );
  return (
    <EditorForm
      key={eventId ?? "create"}
      event={event}
      preview={preview && !unavailable}
    />
  );
}
function EditorForm({
  event,
  preview,
}: {
  event?: OrganizerEvent;
  preview: boolean;
}) {
  const router = useRouter();
  const { save, cancel, removeDraft } = useEventCatalog();
  const form = useEventForm(event);
  const { values, errors, set, build } = form;
  const [notice, setNotice] = useState("");
  const blocked = values.ticket_mode === "native";
  const promoted = values.promotion_plan !== "standard";
  const complete =
    event?.status === "cancelled" || event?.status === "rejected";
  function apply(status: "draft" | "published") {
    setNotice("");
    if (!preview || complete) return;
    if (status === "published" && blocked) {
      setNotice(
        "Native ticketing is reserved for a later release; save this event as a draft.",
      );
      return;
    }
    const result = build(status);
    if (!result) {
      setNotice("Please review the marked fields before continuing.");
      return;
    }
    if (!save(result)) {
      setNotice("This event cannot be changed in the current preview.");
      return;
    }
    setNotice(
      status === "draft"
        ? "Draft updated in this UI preview only."
        : "Published in this local preview with no review required. Nothing was published to the live Geaux337 feed.",
    );
    if (!event) router.push(`/events/${result.id}`);
  }
  function remove() {
    if (!event || !preview || complete) return;
    if (
      !window.confirm(
        event.status === "draft"
          ? "Remove this preview draft?"
          : "Cancel this preview event?",
      )
    )
      return;
    if (event.status === "draft") removeDraft(event.id);
    else cancel(event.id);
    router.push("/events");
  }
  return (
    <>
      <Link
        href="/events"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to events
      </Link>
      <PageHeading
        title={event ? "Edit event" : "Create event"}
        description={
          event
            ? "Update event details and ticketing information."
            : "Create a listing for the Acadiana community."
        }
        actions={event && <EventStatusBadge status={event.status} />}
      />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          apply("published");
        }}
        className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]"
      >
        <fieldset disabled={complete} className="min-w-0 space-y-5">
          <EventDetailsFields values={values} errors={errors} onChange={set} />
          <EventScheduleFields values={values} errors={errors} onChange={set} />
          <TicketModeFields values={values} errors={errors} onChange={set} />
          <PromotionFields
            value={values.promotion_plan}
            onChange={(plan) => set("promotion_plan", plan)}
            disabled={complete}
          />
        </fieldset>
        <div className="min-w-0 space-y-5">
          <EventImageField
            value={values.image_url}
            error={errors.image_url}
            onChange={(value) => set("image_url", value)}
            preview={preview && !complete}
          />
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold">Consumer preview</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                How the listing might appear in Geaux337.
              </p>
            </div>
            <div className="p-4">
              <div className={promoted ? "space-y-3" : "flex gap-3"}>
                <div
                  className={
                    promoted
                      ? "aspect-video overflow-hidden rounded-xl bg-muted"
                      : "size-24 shrink-0 overflow-hidden rounded-xl bg-muted"
                  }
                >
                  <MediaImage
                    src={values.image_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  {promoted && (
                    <span className="mb-2 inline-flex rounded-full bg-brand-soft px-2 py-1 text-[10px] font-semibold text-brand">
                      Promoted · preview
                    </span>
                  )}
                  <p className="text-[10px] font-bold tracking-wide text-brand uppercase">
                    {values.category} ·{" "}
                    {values.ticket_mode === "none"
                      ? "Free"
                      : values.price
                        ? `$${values.price}`
                        : "Price TBD"}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold leading-snug">
                    {values.title || "Your event name"}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5 shrink-0" />
                    {values.startLocal
                      ? values.startLocal.replace("T", " ")
                      : "Date to be set"}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" />
                    {values.venue_name || values.city}
                  </p>
                </div>
              </div>
              {values.ticket_mode === "external" && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-soft p-2.5 text-xs font-medium text-brand">
                  External ticket website
                  <ExternalLink className="size-4" />
                </div>
              )}
              {values.ticket_mode === "native" && (
                <div className="mt-3 rounded-xl bg-muted p-2.5 text-xs font-medium text-muted-foreground">
                  {values.capacity || "—"} spots · Up to{" "}
                  {values.max_per_order || "—"} per order · Native ticketing
                  preview
                </div>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-semibold">Publication</h2>
            <p className="mt-2 flex gap-2 text-xs leading-relaxed text-muted-foreground">
              <Clock className="mt-0.5 size-4 shrink-0" />
              Approved, activated organizers can publish directly. Geaux337
              administrators may reject or remove listings.
            </p>
            <div className="mt-5 grid gap-2">
              <Button
                variant="outline"
                disabled={!preview || complete}
                onClick={() => apply("draft")}
              >
                <Save className="size-4" />
                {event?.status === "published" ? "Save as draft" : "Save draft"}
              </Button>
              <Button
                type="submit"
                disabled={!preview || blocked || complete}
                title={
                  blocked
                    ? "Native ticketing is not available for launch"
                    : undefined
                }
              >
                <Send className="size-4" />
                Publish event
              </Button>
              {event && !complete && (
                <Button
                  variant="ghost"
                  disabled={!preview}
                  className="text-destructive hover:text-destructive"
                  onClick={remove}
                >
                  <Trash2 className="size-4" />
                  {event.status === "draft" ? "Remove draft" : "Cancel event"}
                </Button>
              )}
            </div>
            {notice && (
              <div
                role="status"
                className="mt-3 flex gap-2 rounded-xl bg-muted p-3 text-xs leading-relaxed text-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                {notice}
              </div>
            )}
            {event?.status === "rejected" && (
              <p className="mt-3 text-xs text-destructive">
                This listing was rejected by a platform administrator. Contact
                Geaux337 for assistance.
              </p>
            )}
            {!preview && (
              <p className="mt-3 text-xs text-muted-foreground">
                Server and Clerk integration are required before changes can be
                made.
              </p>
            )}
          </Card>
        </div>
      </form>
    </>
  );
}
