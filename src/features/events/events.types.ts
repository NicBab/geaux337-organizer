export type EventCategory =
  "music" | "food" | "festivals" | "family" | "sports" | "arts" | "nightlife";
export type EventStatus =
  "draft" | "pending_review" | "published" | "cancelled" | "rejected";
export type PromotionPlanId =
  "standard" | "category_1d" | "category_3d" | "category_7d" | "homepage_1d";
export type TicketMode = "none" | "external" | "native";
export type OrganizerEvent = {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  status: EventStatus;
  start_time: string;
  end_time: string;
  venue_name: string;
  address: string;
  city: string;
  image_url?: string;
  age_info: string;
  price: number;
  ticket_mode: TicketMode;
  promotion_plan?: PromotionPlanId;
  website_url?: string;
  ticket_url?: string;
  max_per_order?: number;
  capacity?: number;
  remaining?: number;
  views: number;
  saves: number;
  ticket_clicks: number;
};
export type EventCatalog = {
  events: OrganizerEvent[];
  preview: boolean;
  unavailable: boolean;
};
export type EventFormValues = {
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
  ticket_mode: TicketMode;
  promotion_plan: PromotionPlanId;
  website_url: string;
  ticket_url: string;
  price: string;
  max_per_order: string;
  capacity: string;
};
