import { apiUrl } from "@/config/auth";
import type {
  OrganizerEvent,
  CategoryOption,
  EventImagePreview,
  LocationSuggestion,
  EventStatus,
  TicketMode,
  PromotionPlanId,
  ManagementEvent,
  ManagementEventPage,
  EventWrite,
} from "../events.types";
import { listMemberships } from "@/features/organization/api/organizations";

export class EventRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(
  token: string | null,
  path: string,
  method = "GET",
  body?: object | File,
): Promise<T> {
  if (!token) throw new Error("Sign in to continue.");
  const binary = body instanceof Blob;
  const response = await fetch(apiUrl + "/api/v1/events/" + path, {
    method,
    headers: {
      Authorization: "Bearer " + token,
      ...(body
        ? {
            "Content-Type": binary
              ? "application/octet-stream"
              : "application/json",
          }
        : {}),
    },
    body: body ? (binary ? (body as File) : JSON.stringify(body)) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(method === "GET" ? 20000 : 90000),
  });
  if (!response.ok) {
    const result: { error?: string } = await response.json().catch(() => ({}));
    throw new EventRequestError(
      response.status,
      result.error ?? "Event service is temporarily unavailable.",
    );
  }
  return response.json() as Promise<T>;
}
const organizationPath = (id: string) =>
  "organizations/" + encodeURIComponent(id);
function fromRecord(row: ManagementEvent): OrganizerEvent {
  if (!row.organizationId)
    throw new Error("Invalid organization event response.");
  return {
    id: row.id,
    version: row.version,
    organizationId: row.organizationId,

    organizerName: row.hostName,
    title: row.title,
    description: row.description,
    category: row.category.toLowerCase(),
    categoryLabel: row.categoryLabel,
    status: row.status.toLowerCase() as EventStatus,
    schedule: row.schedule ?? [],
    start_time: row.startsAt ?? "",
    end_time: row.endsAt ?? "",
    archiveAt: row.archiveAt,
    latitude: row.latitude,
    longitude: row.longitude,
    venue_name: row.venueName,
    address: row.address,
    city: row.city,
    age_info: row.ageInfo,
    image_url: row.imageUrl ?? undefined,
    imageId: row.imageId ?? null,
    website_url: row.websiteUrl ?? undefined,
    ticket_mode: row.ticketMode.toLowerCase() as TicketMode,
    promotion_plan: row.requestedPromotionPlan.toLowerCase() as PromotionPlanId,
    promotionGrant: row.promotionGrant ?? null,
    promotionEligible: row.promotionEligible === true,
    ticket_url: row.ticketUrl ?? undefined,
    price: row.priceCents === null ? null : row.priceCents / 100,
    capacity: row.capacity ?? undefined,
    max_per_order: row.maxPerOrder ?? undefined,
    lastReason: row.lastReason ?? undefined,
    views: row.metrics?.views ?? null,
    saves: row.metrics?.saves ?? null,
    ticket_clicks: row.metrics?.ticketClicks ?? null,
  };
}
async function listAll(token: string | null, path: string) {
  const rows = new Map<string, OrganizerEvent>();
  const pageSize = 100;
  for (let page = 1; ; page++) {
    const result = await request<ManagementEventPage>(
      token,
      path + "?page=" + page + "&pageSize=" + pageSize,
    );
    for (const item of result.events) rows.set(item.id, fromRecord(item));
    if (page * pageSize >= result.total || result.events.length < pageSize)
      return [...rows.values()];
  }
}

export async function listEvents(token: string | null) {
  const { organizations } = await listMemberships(token);
  const owners = organizations.filter(
    (org) => org.role === "OWNER" && org.permissions.includes("events:manage"),
  );
  if (!owners.length) throw new Error("No active organizer membership.");
  const events = (
    await Promise.all(
      owners.map((org) => listAll(token, organizationPath(org.id))),
    )
  ).flat();
  return { events, owners };
}
export async function saveEvent(
  token: string | null,
  organizationId: string,
  input: EventWrite,
  existing?: OrganizerEvent,
  requestId?: string,
) {
  if (existing && existing.organizationId !== organizationId)
    throw new Error("Event organization changed.");
  const path = organizationPath(organizationId);
  const result = await request<{ event: ManagementEvent }>(
    token,
    existing ? path + "/" + encodeURIComponent(existing.id) : path,
    existing ? "PATCH" : "POST",
    existing
      ? { ...input, version: existing.version }
      : { ...input, ...(requestId ? { requestId } : {}) },
  );
  if (result.event.organizationId !== organizationId)
    throw new Error("Unexpected event organization.");
  if (requestId && result.event.id !== requestId)
    throw new Error("Unexpected event request response.");
  return fromRecord(result.event);
}
export async function cancelEvent(token: string | null, event: OrganizerEvent) {
  const result = await request<{ event: ManagementEvent }>(
    token,
    organizationPath(event.organizationId) +
      "/" +
      encodeURIComponent(event.id) +
      "/cancel",
    "POST",
    { version: event.version },
  );
  if (result.event.organizationId !== event.organizationId)
    throw new Error("Unexpected event organization.");
  return fromRecord(result.event);
}

export async function searchEventLocations(
  token: string | null,
  organizationId: string,
  address: string,
  city: string,
) {
  return request<{ locations: LocationSuggestion[] }>(
    token,
    organizationPath(organizationId) + "/location-search",
    "POST",
    { address, city },
  );
}

export function uploadEventImage(
  token: string | null,
  organizationId: string,
  file: File,
) {
  return request<EventImagePreview>(
    token,
    organizationPath(organizationId) + "/images",
    "POST",
    file,
  );
}
export function getEventImage(
  token: string | null,
  organizationId: string,
  imageId: string,
) {
  return request<EventImagePreview>(
    token,
    organizationPath(organizationId) +
      "/images" +
      "/" +
      encodeURIComponent(imageId),
  );
}

export async function listEventCategories(
  signal?: AbortSignal,
): Promise<CategoryOption[]> {
  const response = await fetch(apiUrl + "/api/v1/events/categories", {
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("Unable to load event categories.");
  const { categories }: { categories: CategoryOption[] } =
    await response.json();
  if (
    !Array.isArray(categories) ||
    !categories.every(
      (c) =>
        typeof c.id === "string" &&
        /^[A-Z0-9]+(?:_[A-Z0-9]+)*$/.test(c.id) &&
        c.id !== "ALL" &&
        typeof c.label === "string",
    )
  )
    throw new Error("Invalid category response.");
  return categories.map((c) => ({ id: c.id.toLowerCase(), label: c.label }));
}

export async function duplicateEvent(
  token: string | null,
  event: OrganizerEvent,
  requestId: string,
) {
  const result = await request<{ event: ManagementEvent }>(
    token,
    organizationPath(event.organizationId) +
      "/" +
      encodeURIComponent(event.id) +
      "/duplicate",
    "POST",
    { version: event.version, requestId },
  );
  if (result.event.organizationId !== event.organizationId)
    throw new Error("Unexpected event organization.");
  if (result.event.id !== requestId || result.event.status !== "DRAFT")
    throw new Error("Unexpected duplicate response.");
  return fromRecord(result.event);
}

export type PromotionCheckoutStatus = {
  enabled: boolean;
  sandbox: boolean;
  reconciled?: boolean;
  order: {
    plan: Uppercase<PromotionPlanId>;
    status: "PENDING" | "FULFILLED" | "EXPIRED" | "REVIEW_REQUIRED";
    amountCents: number;
    expiresAt: string;
    paidAt: string | null;
  } | null;
};

export function getPromotionCheckout(
  token: string | null,
  event: Pick<OrganizerEvent, "id" | "organizationId">,
) {
  return request<PromotionCheckoutStatus>(
    token,
    organizationPath(event.organizationId) +
      "/" +
      encodeURIComponent(event.id) +
      "/promotion-checkout",
  );
}
export async function startPromotionCheckout(
  token: string | null,
  event: OrganizerEvent,
  plan: PromotionPlanId,
) {
  const result = await request<{ url: string }>(
    token,
    organizationPath(event.organizationId) +
      "/" +
      encodeURIComponent(event.id) +
      "/promotion-checkout",
    "POST",
    { plan: plan.toUpperCase() },
  );
  const url = new URL(result.url);
  if (url.origin !== "https://checkout.stripe.com")
    throw new Error("Invalid checkout destination.");
  return { url: url.href };
}
