"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  MapPin,
  CalendarDays,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { startPromotionCheckout } from "../api/event-catalog";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button, buttonClass } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import { Card } from "@/components/ui/Card";
import { MediaImage } from "@/components/ui/MediaImage";
import { useEventCatalog } from "../hooks/useEventCatalog";
import { useEventImage } from "../hooks/useEventImage";
import { useEventForm } from "../hooks/useEventForm";
import { useEventBatch } from "../hooks/useEventBatch";
import { EventBatchQueue } from "./EventBatchQueue";
import { EventDetailsFields } from "./EventDetailsFields";
import { EventScheduleFields } from "./EventScheduleFields";
import { EventImageField } from "./EventImageField";
import { TicketModeFields } from "./TicketModeFields";
import {
  getPromotionPlan,
  promotionPrice,
  promotionStatusLabel,
} from "../event-promotions";
import { formatShortDay, formatTime } from "@/lib/dates";
import { PromotionCheckout } from "./PromotionCheckout";
import { PromotionFields } from "./PromotionFields";
import { EventMetrics } from "./EventMetrics";
import { EventStatusBadge } from "./EventStatusBadge";
import type { OrganizerEvent } from "../events.types";
export function EventEditor({ eventId }: { eventId?: string }) {
  const { events, loading, error, unavailable, refresh } = useEventCatalog();
  if (loading)
    return <p className="text-sm text-muted-foreground">Loading event…</p>;
  if (unavailable)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-destructive">
          {error ?? "Event service unavailable."}
        </p>
        <Button onClick={refresh}>Retry</Button>
      </div>
    );
  const event = events.find((e) => e.id === eventId);
  if (eventId && !event)
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <h1 className="text-xl font-semibold">Event not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This listing does not exist or is not accessible to your organization.
        </p>
        <Link href="/events" className={`${buttonClass("outline")} mt-5`}>
          Back to events
        </Link>
      </div>
    );
  return <EditorForm key={eventId ?? "create"} event={event} />;
}
function EditorForm({ event }: { event?: OrganizerEvent }) {
  const router = useRouter();
  const { getToken } = useAuth();
  const submitting = useRef(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const { save, cancel, owners, busy, unavailable } = useEventCatalog();
  const [original, setOriginal] = useState(event);
  const [organizationId, setOrganizationId] = useState(
    event?.organizationId ?? (owners.length === 1 ? owners[0].id : ""),
  );
  const form = useEventForm(original);
  const {
    values,
    errors,
    set,
    build,
    selectLocation,
    selectImage,
    resetForAnother,
  } = form;
  const image = useEventImage(values.imageId, organizationId);
  const batch = useEventBatch(form, (input, id) =>
    save(organizationId, input, undefined, id),
  );
  const [notice, setNotice] = useState("");
  const blocked = values.ticket_mode === "native";
  const promoted = values.promotion_plan !== "standard";
  const grantStatus = original?.promotionGrant?.status;
  const checkoutSelected =
    promoted &&
    grantStatus !== "ACTIVE" &&
    grantStatus !== "REVOKED" &&
    grantStatus !== "INACTIVE";
  const checkoutPrice = promotionPrice(
    getPromotionPlan(values.promotion_plan).cents,
  );
  const complete = !!event && !["draft", "published"].includes(event.status);
  const canCancel =
    !!event && ["draft", "published", "pending_review"].includes(event.status);
  const editable =
    !unavailable &&
    !busy &&
    !checkoutBusy &&
    !batch.busy &&
    !image.uploading &&
    !complete;
  async function submitBatch(status: "draft" | "published") {
    if (!editable || original || !organizationId) return;
    if (await batch.submit(status)) router.push("/events");
  }

  async function apply(status: "draft" | "published", another = false) {
    setNotice("");
    if (
      submitting.current ||
      !editable ||
      (original?.status === "published" && status === "draft")
    )
      return;
    if (!organizationId) {
      setNotice("Select an organization before saving.");
      return;
    }
    if (status === "published" && blocked) {
      setNotice(
        "Native ticketing is reserved for a later release; save this event as a draft.",
      );
      return;
    }
    const input = build(status);
    if (!input) {
      setNotice("Please review the marked fields before continuing.");
      return;
    }
    submitting.current = true;
    setCheckoutBusy(true);
    try {
      const result = await save(organizationId, input, original);
      if (status === "published" && checkoutSelected) {
        setOriginal(result);
        // Saving creates the event identity first. A failed checkout must not
        // retry the creation or lose the published listing.
        if (result.promotionGrant?.status === "ACTIVE") {
          setNotice("Event published. Promotion is already active.");
          if (!event) router.push(`/events/${result.id}`);
          return;
        }
        try {
          const checkout = await startPromotionCheckout(
            await getToken(),
            result,
            values.promotion_plan,
          );
          window.location.assign(checkout.url);
          return;
        } catch (error) {
          if (!event && !original) {
            router.replace(`/events/${result.id}?promotion=retry`);
          }
          setNotice(
            "Event saved. Checkout could not open: " +
              (error instanceof Error
                ? error.message
                : "Unable to open checkout.") +
              " Resume checkout below.",
          );
          return;
        }
      }
      if (another) {
        resetForAnother();
        setNotice(
          status === "draft"
            ? "Draft saved. Create another event below."
            : "Event published. Create another event below.",
        );
        window.scrollTo({ top: 0 });
        return;
      }
      setOriginal(result);
      setNotice(status === "draft" ? "Draft saved." : "Event published.");
      if (!event) router.push(`/events/${result.id}`);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to save event.",
      );
    } finally {
      submitting.current = false;
      setCheckoutBusy(false);
    }
  }
  async function remove() {
    if (!original || !canCancel || busy || image.uploading || unavailable)
      return;
    if (
      !window.confirm(
        original.status === "draft"
          ? "Cancel this draft? The record will be retained."
          : "Cancel this event? It will be removed from discovery.",
      )
    )
      return;
    try {
      await cancel(original);
      router.push("/events");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Unable to cancel event.",
      );
    }
  }
  return (
    <>
      <Link
        href="/events"
        onClick={(e) => {
          if (
            batch.busy ||
            (batch.active &&
              !window.confirm(
                "Discard the unsaved batch? Already saved events will remain.",
              ))
          )
            e.preventDefault();
        }}
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to events
      </Link>
      <PageHeading
        title={
          event ? (complete ? "Event details" : "Edit event") : "Create event"
        }
        description={
          event
            ? "Update event details and ticketing information."
            : "Create a listing for the Acadiana community."
        }
        actions={event && <EventStatusBadge status={event.status} />}
      />
      {event && (
        <div className="mb-5">
          <EventMetrics
            events={[event]}
            unavailable={unavailable}
            analytics
            singleEvent
          />
        </div>
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (batch.active) void submitBatch("published");
          else void apply("published");
        }}
        className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]"
      >
        <fieldset disabled={!editable} className="min-w-0 space-y-5">
          {owners.length > 1 || event ? (
            <Card className="p-5">
              <Label htmlFor="event-organization">Organization</Label>
              <Select
                id="event-organization"
                value={organizationId}
                onChange={(e) => {
                  if (values.imageId) selectImage(null);
                  setOrganizationId(e.target.value);
                }}
                disabled={!!original || busy || batch.active}
                className="mt-2 w-full"
              >
                <option value="">Select organization</option>
                {owners.map((org) => (
                  <option value={org.id} key={org.id}>
                    {org.name}
                  </option>
                ))}
              </Select>
            </Card>
          ) : null}
          <EventDetailsFields values={values} errors={errors} onChange={set} />
          <EventScheduleFields
            values={values}
            errors={errors}
            onChange={set}
            editable={editable}
            onSelectLocation={selectLocation}
            organizationId={organizationId}
          />
          <TicketModeFields values={values} errors={errors} onChange={set} />
          {original && (
            <Card className="p-4">
              <h2 className="text-sm font-semibold">Current promotion</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {promotionStatusLabel(
                  original.promotion_plan,
                  original.promotionGrant,
                )}
              </p>
              {original.promotionGrant && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatShortDay(original.promotionGrant.startsAt)} ·{" "}
                  {formatTime(original.promotionGrant.startsAt)} to{" "}
                  {formatShortDay(original.promotionGrant.endsAt)} ·{" "}
                  {formatTime(original.promotionGrant.endsAt)} Central
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                Verified sandbox and complimentary promotion placements are
                shown here.
              </p>
            </Card>
          )}
          <PromotionFields
            value={values.promotion_plan}
            onChange={(plan) => set("promotion_plan", plan)}
            disabled={
              complete ||
              grantStatus === "ACTIVE" ||
              grantStatus === "REVOKED" ||
              grantStatus === "INACTIVE"
            }
          />
          {grantStatus === "ACTIVE" && (
            <p className="text-xs text-muted-foreground">
              An existing promotion is active; no additional payment is needed.
            </p>
          )}
          {grantStatus === "REVOKED" && (
            <p className="text-xs text-muted-foreground">
              This promotion was revoked. Contact Geaux337 support before
              purchasing again.
            </p>
          )}
          {original && (
            <PromotionCheckout
              event={original}
              plan={values.promotion_plan}
              disabled={
                !editable || original.promotion_plan !== values.promotion_plan
              }
            />
          )}
        </fieldset>
        <div className="min-w-0 space-y-5">
          <EventImageField
            value={values.image_url}
            imageId={values.imageId}
            image={image}
            onSelect={selectImage}
            error={errors.image_url}
            onChange={(value) => set("image_url", value)}
            disabled={!editable}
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
                    src={image.preview ?? values.image_url}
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
                        ? `$${values.price}${values.ticket_mode === "at_door" ? " at door" : ""}`
                        : "Price TBD"}
                  </p>
                  <p className="mt-1 text-[15px] font-semibold leading-snug">
                    {values.title || "Your event name"}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5 shrink-0" />
                    {values.schedule.length > 1
                      ? `${values.schedule.length} scheduled time slots`
                      : values.schedule[0]?.startLocal || values.startLocal
                        ? (
                            values.schedule[0]?.startLocal || values.startLocal
                          ).replace("T", " ")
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
          {!original && (
            <EventBatchQueue
              batch={batch}
              disabled={!editable || !organizationId}
              dirty={form.dirty}
              onSubmit={(status) => void submitBatch(status)}
              onFormFocus={() => window.scrollTo({ top: 0 })}
            />
          )}
          <Card className="p-5">
            <h2 className="text-base font-semibold">Publication</h2>
            <p className="mt-2 flex gap-2 text-xs leading-relaxed text-muted-foreground">
              <Clock className="mt-0.5 size-4 shrink-0" />
              Approved, activated organizers can publish directly. Geaux337
              administrators may reject or remove listings.
            </p>
            {!batch.active && (
              <div className="mt-5 grid gap-2">
                <Button
                  variant="outline"
                  disabled={
                    !editable ||
                    original?.status === "published" ||
                    !organizationId
                  }
                  onClick={() => void apply("draft")}
                >
                  <Save className="size-4" />
                  Save draft
                </Button>
                {!original && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!editable || !organizationId}
                    onClick={() => void apply("draft", true)}
                  >
                    Save draft &amp; create another
                  </Button>
                )}
                {!original && !checkoutSelected && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!editable || blocked || !organizationId}
                    onClick={() => void apply("published", true)}
                  >
                    Publish &amp; create another
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={!editable || blocked || !organizationId}
                  title={
                    blocked
                      ? "Native ticketing is not available for launch"
                      : undefined
                  }
                >
                  <Send className="size-4" />
                  {busy || checkoutBusy
                    ? "Saving…"
                    : checkoutSelected
                      ? (original?.status === "published"
                          ? "Save & checkout · "
                          : "Publish & checkout · ") + checkoutPrice
                      : original?.status === "published"
                        ? "Save changes"
                        : "Publish event"}
                </Button>
                {canCancel && event && (
                  <Button
                    variant="ghost"
                    disabled={busy || unavailable || image.uploading}
                    className="text-destructive hover:text-destructive"
                    onClick={() => void remove()}
                  >
                    <Trash2 className="size-4" />
                    {event.status === "draft" ? "Cancel draft" : "Cancel event"}
                  </Button>
                )}
              </div>
            )}
            {notice && (
              <div
                role="status"
                className="mt-3 flex gap-2 rounded-xl bg-muted p-3 text-xs leading-relaxed text-foreground"
              >
                {notice}
              </div>
            )}
            {event?.status === "rejected" && (
              <p className="mt-3 text-xs text-destructive">
                This listing was rejected by a platform administrator. Contact
                Geaux337 for assistance.
              </p>
            )}
            {event?.lastReason && (
              <p className="mt-3 text-xs text-muted-foreground">
                Last moderation reason: {event.lastReason}
              </p>
            )}
            {complete && (
              <p className="mt-3 text-xs text-muted-foreground">
                This listing is read-only in its current status.
              </p>
            )}
          </Card>
        </div>
      </form>
    </>
  );
}
