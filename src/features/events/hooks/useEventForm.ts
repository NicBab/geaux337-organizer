"use client";
import { useState } from "react";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { EVENT_TIME_ZONE } from "@/lib/dates";
import type {
  EventFormValues,
  EventWrite,
  OrganizerEvent,
} from "../events.types";

function localDate(value: string) {
  return value
    ? format(
        new TZDate(new Date(value).getTime(), EVENT_TIME_ZONE),
        "yyyy-MM-dd'T'HH:mm",
      )
    : "";
}
function utcDate(value: string) {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return "";
  const [, year, month, day, hour, minute] = match;
  const date = new TZDate(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    0,
    0,
    EVENT_TIME_ZONE,
  );
  return Number.isFinite(date.getTime()) &&
    format(date, "yyyy-MM-dd'T'HH:mm") === value
    ? date.toISOString()
    : "";
}
function initial(event?: OrganizerEvent): EventFormValues {
  return {
    location:
      event && event.latitude !== null && event.longitude !== null
        ? { latitude: event.latitude, longitude: event.longitude }
        : null,
    title: event?.title ?? "",
    description: event?.description ?? "",
    category: event?.category ?? "music",
    schedule: (event?.schedule ?? []).map((slot) => ({
      startLocal: localDate(slot.startsAt),
      endLocal: localDate(slot.endsAt),
    })),
    startLocal: localDate(event?.start_time ?? ""),
    endLocal: localDate(event?.end_time ?? ""),
    venue_name: event?.venue_name ?? "",
    address: event?.address ?? "",
    city: event?.city ?? "Lafayette",
    age_info: event?.age_info ?? "All ages",
    image_url: event?.imageId ? "" : (event?.image_url ?? ""),
    imageId: event?.imageId ?? null,
    ticket_mode: event?.ticket_mode ?? "none",
    promotion_plan: event?.promotion_plan ?? "standard",
    website_url: event?.website_url ?? "",
    ticket_url: event?.ticket_url ?? "",
    price: event ? (event.price === null ? "" : String(event.price)) : "",
    max_per_order: String(event?.max_per_order ?? 6),
    capacity: event?.capacity === undefined ? "" : String(event.capacity),
  };
}
function secureUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !!url.hostname
    );
  } catch {
    return false;
  }
}
export function useEventForm(event?: OrganizerEvent) {
  const [dirty, setDirty] = useState(false);
  const [values, setValues] = useState<EventFormValues>(() => initial(event));
  const [errors, setErrors] = useState<
    Partial<Record<keyof EventFormValues, string>>
  >({});
  function set<K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) {
    setDirty(true);
    setValues((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "image_url" ? { imageId: null } : {}),
      ...((key === "address" || key === "city") && previous[key] !== value
        ? { location: null }
        : {}),
    }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }
  function selectImage(imageId: string | null) {
    setDirty(true);
    setValues((previous) => ({ ...previous, imageId, image_url: "" }));
    setErrors((previous) => ({ ...previous, image_url: undefined }));
  }
  function selectLocation(
    suggestion: EventFormValues["location"] & { address: string; city: string },
  ) {
    setDirty(true);
    setValues((previous) => ({
      ...previous,
      address: suggestion.address,
      city: suggestion.city,
      location: {
        latitude: suggestion.latitude,
        longitude: suggestion.longitude,
      },
    }));
    setErrors((previous) => ({ ...previous, address: undefined }));
  }
  function build(
    status: "draft" | "published",
    snapshot = values,
    markErrors = true,
  ): EventWrite | null {
    const next: typeof errors = {};
    const title = snapshot.title.trim();
    if (!title) next.title = "Enter an event name.";
    const mustComplete = status !== "draft";
    const schedule = snapshot.schedule.map((slot) => ({
      startsAt: utcDate(slot.startLocal),
      endsAt: utcDate(slot.endLocal),
    }));
    if (
      schedule.length > 31 ||
      schedule.some((slot, i) => {
        const local = snapshot.schedule[i]!;
        const startDay = Date.parse(local.startLocal.slice(0, 10));
        const endDay = Date.parse(local.endLocal.slice(0, 10));
        const previous = snapshot.schedule[i - 1];
        return (
          !slot.startsAt ||
          !slot.endsAt ||
          slot.endsAt <= slot.startsAt ||
          endDay - startDay > 86400000 ||
          (i > 0 && slot.startsAt < schedule[i - 1]!.endsAt) ||
          (!!previous &&
            ![0, 86400000].includes(
              startDay - Date.parse(previous.startLocal.slice(0, 10)),
            ))
        );
      })
    )
      next.schedule =
        "Enter up to 31 valid, ordered, non-overlapping time slots on the same or consecutive days.";
    const start = schedule[0]?.startsAt ?? utcDate(snapshot.startLocal),
      end = schedule.at(-1)?.endsAt ?? utcDate(snapshot.endLocal);
    if (mustComplete && !snapshot.description.trim())
      next.description = "Describe your event.";
    if (mustComplete && !snapshot.venue_name.trim())
      next.venue_name = "Enter a venue name.";
    if (mustComplete && !snapshot.address.trim())
      next.address = "Enter the venue address.";
    if ((mustComplete || snapshot.startLocal) && !start)
      next.startLocal = "Choose a valid local start date and time.";
    if ((mustComplete || snapshot.endLocal) && !end)
      next.endLocal = "Choose a valid local end date and time.";
    if (start && end && end <= start)
      next.endLocal = "End time must be after the start time.";
    const external = snapshot.ticket_mode === "external",
      native = snapshot.ticket_mode === "native";
    if (
      external &&
      (mustComplete || snapshot.ticket_url) &&
      !secureUrl(snapshot.ticket_url.trim())
    )
      next.ticket_url = "Enter a full HTTPS ticket URL.";
    if (snapshot.website_url.trim() && !secureUrl(snapshot.website_url.trim()))
      next.website_url = "Enter a full HTTPS business website URL.";
    const price = snapshot.price.trim() === "" ? null : Number(snapshot.price);
    if (
      snapshot.ticket_mode !== "none" &&
      price !== null &&
      (!Number.isFinite(price) ||
        price < 0 ||
        price > 100000 ||
        !/^\d+(\.\d{1,2})?$/.test(snapshot.price.trim() || "0"))
    )
      next.price = "Enter a valid price with up to 2 decimal places.";
    if (
      (snapshot.ticket_mode === "at_door" ||
        snapshot.ticket_mode === "unknown") &&
      price === 0
    )
      next.price = "Select free admission for a confirmed zero price.";
    const maxPerOrder = Number(snapshot.max_per_order);
    if (
      native &&
      (!Number.isSafeInteger(maxPerOrder) ||
        maxPerOrder < 1 ||
        maxPerOrder > 100)
    )
      next.max_per_order = "Enter a whole-number limit from 1 to 100.";
    const capacity = Number(snapshot.capacity);
    if (
      native &&
      (mustComplete || snapshot.capacity) &&
      (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 100000)
    )
      next.capacity = "Enter a whole-number capacity from 1 to 100,000.";
    if (snapshot.image_url.trim() && !secureUrl(snapshot.image_url.trim()))
      next.image_url = "Use a valid HTTPS image URL.";
    if (native && snapshot.capacity.trim() && maxPerOrder > capacity)
      next.max_per_order = "Maximum tickets per order cannot exceed capacity.";
    if (mustComplete && native)
      next.ticket_mode = "Native ticketing is not available yet.";
    if (markErrors) setErrors(next);
    if (Object.keys(next).length) return null;
    return {
      title,
      description: snapshot.description.trim(),
      category: snapshot.category.toUpperCase() as Uppercase<
        EventFormValues["category"]
      >,
      schedule,
      startsAt: start || null,
      endsAt: end || null,
      venueName: snapshot.venue_name.trim(),
      address: snapshot.address.trim(),
      city: snapshot.city,
      ageInfo: snapshot.age_info,
      imageId: snapshot.imageId,
      imageUrl: snapshot.imageId ? null : snapshot.image_url.trim() || null,
      websiteUrl: snapshot.website_url.trim() || null,
      latitude: snapshot.location?.latitude ?? null,
      longitude: snapshot.location?.longitude ?? null,
      ticketMode: snapshot.ticket_mode.toUpperCase() as Uppercase<
        EventFormValues["ticket_mode"]
      >,
      ticketUrl: external ? snapshot.ticket_url.trim() || null : null,
      priceCents:
        snapshot.ticket_mode === "none"
          ? 0
          : native
            ? Math.round((price ?? 0) * 100)
            : price === null
              ? null
              : Math.round(price * 100),
      maxPerOrder: native ? maxPerOrder : null,
      capacity: native && snapshot.capacity.trim() ? capacity : null,
      requestedPromotionPlan:
        snapshot.promotion_plan.toUpperCase() as Uppercase<
          EventFormValues["promotion_plan"]
        >,
      intent: status === "published" ? "PUBLISH" : "DRAFT",
    };
  }
  function load(snapshot: EventFormValues) {
    setValues(snapshot);
    setDirty(true);
    setErrors({});
  }
  function resetForAnother() {
    setDirty(false);
    setValues((previous) => ({
      ...initial(),
      venue_name: previous.venue_name,
      address: previous.address,
      city: previous.city,
      location: previous.location,
      website_url: previous.website_url,
    }));
    setErrors({});
  }
  return {
    values,
    dirty,
    load,
    errors,
    set,
    build,
    selectLocation,
    selectImage,
    resetForAnother,
  };
}
