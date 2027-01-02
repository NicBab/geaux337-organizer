export type EventCategory = string;
export type CategoryOption = { id: string; label: string };
export type EventStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "cancelled"
  | "rejected"
  | "unpublished"
  | "passed"
  | "archived";
export type PromotionPlanId =
  "standard" | "category_1d" | "category_3d" | "category_7d" | "homepage_1d";
export type PromotionGrant = {
  plan: Uppercase<PromotionPlanId>;
  startsAt: string;
  endsAt: string;
  status: "ACTIVE" | "EXPIRED" | "REVOKED" | "INACTIVE";
  source: "COMPLIMENTARY" | "DEVELOPMENT" | "STRIPE_TEST" | "STRIPE_LIVE";
};
export type TicketMode = "none" | "external" | "native" | "at_door" | "unknown";
export type OrganizerEvent = {
  id: string;
  version: number;
  archiveAt: string | null;
  latitude: number | null;
  longitude: number | null;
  organizationId: string;
  organizerName: string;
  lastReason?: string;
  title: string;
  description: string;
  category: EventCategory;
  categoryLabel?: string;
  status: EventStatus;
  schedule?: EventSchedule[];
  start_time: string;
  end_time: string;
  venue_name: string;
  address: string;
  city: string;
  image_url?: string;
  imageId?: string | null;
  age_info: string;
  price: number | null;
  ticket_mode: TicketMode;
  promotion_plan?: PromotionPlanId;
  promotionGrant?: PromotionGrant | null;
  promotionEligible?: boolean;
  website_url?: string;
  ticket_url?: string;
  max_per_order?: number;
  capacity?: number;
  remaining?: number;
  views: number | null;
  saves: number | null;
  ticket_clicks: number | null;
};
export type EventLocation = { latitude: number; longitude: number };
export type LocationSuggestion = EventLocation & {
  label: string;
  address: string;
  city: string;
};

export type EventSchedule = { startsAt: string; endsAt: string };
export type LocalSchedule = { startLocal: string; endLocal: string };

export type EventFormValues = {
  schedule: LocalSchedule[];
  location: EventLocation | null;
  title: string;
  description: string;
  category: EventCategory;
  startLocal: string;
  endLocal: string;
  venue_name: string;
  address: string;
  city: string;
  age_info: string;
  image_url: string;
  imageId: string | null;
  ticket_mode: TicketMode;
  promotion_plan: PromotionPlanId;
  website_url: string;
  ticket_url: string;
  price: string;
  max_per_order: string;
  capacity: string;
};

// Batch 18 server management API contract.
export type EventWrite = {
  title: string;
  description: string;
  category: string;
  categoryLabel?: string;
  schedule?: EventSchedule[];
  startsAt: string | null;
  endsAt: string | null;
  venueName: string;
  address: string;
  city: string;
  ageInfo: string;
  imageUrl: string | null;
  imageId?: string | null;
  websiteUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  ticketMode: Uppercase<TicketMode>;
  ticketUrl: string | null;
  priceCents: number | null;
  capacity: number | null;
  maxPerOrder: number | null;
  requestedPromotionPlan: Uppercase<PromotionPlanId>;
  intent: "DRAFT" | "PUBLISH";
};
export type ManagementEvent = Omit<EventWrite, "intent"> & {
  id: string;
  organizationId: string | null;
  organizerApplicationId: string | null;
  hostName: string;
  status: Uppercase<EventStatus>;
  archiveAt: string | null;
  version: number;
  createdAt: string;
  lastReason: string | null;
  promotionGrant?: PromotionGrant | null;
  promotionEligible?: boolean;
  metrics?: { views: number; saves: number; ticketClicks: number } | null;
};
export type ManagementEventPage = {
  events: ManagementEvent[];
  total: number;
  page: number;
  pageSize: number;
};

export type EventImagePreview = { imageId: string; previewDataUrl: string };
