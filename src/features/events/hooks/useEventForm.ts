"use client";
import { useState } from "react";
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { EVENT_TIME_ZONE } from "@/lib/dates";
import type {
  EventFormValues,
  EventStatus,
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
    title: event?.title ?? "",
    description: event?.description ?? "",
    category: event?.category ?? "music",
    startLocal: localDate(event?.start_time ?? ""),
    endLocal: localDate(event?.end_time ?? ""),
    venue_name: event?.venue_name ?? "",
    address: event?.address ?? "",
    city: event?.city ?? "Lafayette",
    age_info: event?.age_info ?? "All ages",
    image_url: event?.image_url ?? "",
    ticket_mode: event?.ticket_mode ?? "none",
    promotion_plan: event?.promotion_plan ?? "standard",
    website_url: event?.website_url ?? "",
    ticket_url: event?.ticket_url ?? "",
    price: event ? String(event.price) : "",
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
  const [values, setValues] = useState<EventFormValues>(() => initial(event));
  const [errors, setErrors] = useState<
    Partial<Record<keyof EventFormValues, string>>
  >({});
  function set<K extends keyof EventFormValues>(
    key: K,
    value: EventFormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }
  function build(status: EventStatus): OrganizerEvent | null {
    const next: typeof errors = {};
    const title = values.title.trim();
    if (!title) next.title = "Enter an event name.";
    const mustComplete = status !== "draft";
    const start = utcDate(values.startLocal),
      end = utcDate(values.endLocal);
    if (mustComplete && !values.description.trim())
      next.description = "Describe your event.";
    if (mustComplete && !values.venue_name.trim())
      next.venue_name = "Enter a venue name.";
    if (mustComplete && !values.address.trim())
      next.address = "Enter the venue address.";
    if ((mustComplete || values.startLocal) && !start)
      next.startLocal = "Choose a valid local start date and time.";
    if ((mustComplete || values.endLocal) && !end)
      next.endLocal = "Choose a valid local end date and time.";
    if (start && end && end <= start)
      next.endLocal = "End time must be after the start time.";
    const external = values.ticket_mode === "external",
      native = values.ticket_mode === "native";
    if (
      external &&
      (mustComplete || values.ticket_url) &&
      !secureUrl(values.ticket_url.trim())
    )
      next.ticket_url = "Enter a full HTTPS ticket URL.";
    if (values.website_url.trim() && !secureUrl(values.website_url.trim()))
      next.website_url = "Enter a full HTTPS business website URL.";
    const price = values.price.trim() === "" ? 0 : Number(values.price);
    if (
      (native || external) &&
      (!Number.isFinite(price) ||
        price < 0 ||
        price > 100000 ||
        !/^\d+(\.\d{1,2})?$/.test(values.price.trim() || "0"))
    )
      next.price = "Enter a valid price with up to 2 decimal places.";
    const maxPerOrder = Number(values.max_per_order);
    if (
      native &&
      (!Number.isSafeInteger(maxPerOrder) ||
        maxPerOrder < 1 ||
        maxPerOrder > 100)
    )
      next.max_per_order = "Enter a whole-number limit from 1 to 100.";
    const capacity = Number(values.capacity);
    if (
      native &&
      (mustComplete || values.capacity) &&
      (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 100000)
    )
      next.capacity = "Enter a whole-number capacity from 1 to 100,000.";
    if (
      values.image_url &&
      !values.image_url.startsWith("data:image/") &&
      !secureUrl(values.image_url)
    )
      next.image_url = "Use a valid HTTPS image URL or local image.";
    setErrors(next);
    if (Object.keys(next).length) return null;
    return {
      id: event?.id ?? `preview-${crypto.randomUUID()}`,
      title,
      description: values.description.trim(),
      category: values.category,
      status,
      start_time: start,
      end_time: end,
      venue_name: values.venue_name.trim(),
      address: values.address.trim(),
      city: values.city,
      age_info: values.age_info,
      image_url: values.image_url || undefined,
      ticket_mode: values.ticket_mode,
      promotion_plan:
        values.promotion_plan === "standard"
          ? undefined
          : values.promotion_plan,
      website_url: values.website_url.trim() || undefined,
      ticket_url: external ? values.ticket_url.trim() : undefined,
      price: external || native ? price : 0,
      max_per_order: native ? maxPerOrder : undefined,
      capacity: native && capacity > 0 ? capacity : undefined,
      remaining: native && capacity > 0 ? capacity : undefined,
      views: event?.views ?? 0,
      saves: event?.saves ?? 0,
      ticket_clicks: event?.ticket_clicks ?? 0,
    };
  }
  return { values, errors, set, build };
}
