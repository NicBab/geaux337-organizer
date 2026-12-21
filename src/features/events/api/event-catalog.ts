import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { TZDate } from "@date-fns/tz";
import { addDays } from "date-fns";
import { chicagoDay, EVENT_TIME_ZONE } from "@/lib/dates";
import { isPromotionPlan } from "../event-promotions";
import type { EventCatalog, OrganizerEvent } from "../events.types";

type Fixture = Omit<OrganizerEvent, "start_time" | "end_time"> & {
  dayOffset: number;
  hour: number;
  duration: number;
  image_file: string;
};
function validFixture(value: unknown): value is Fixture {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    [
      "id",
      "title",
      "description",
      "venue_name",
      "city",
      "address",
      "age_info",
      "image_file",
    ].every((key) => typeof row[key] === "string") &&
    typeof row.image_file === "string" &&
    /^preview-[a-z-]+\.jpg$/.test(row.image_file) &&
    [
      "music",
      "food",
      "festivals",
      "family",
      "sports",
      "arts",
      "nightlife",
    ].includes(String(row.category)) &&
    ["draft", "pending_review", "published", "cancelled", "rejected"].includes(
      String(row.status),
    ) &&
    ["none", "external", "native"].includes(String(row.ticket_mode)) &&
    (row.website_url === undefined || typeof row.website_url === "string") &&
    (row.max_per_order === undefined ||
      (typeof row.max_per_order === "number" &&
        Number.isSafeInteger(row.max_per_order) &&
        row.max_per_order >= 1 &&
        row.max_per_order <= 100)) &&
    (row.promotion_plan === undefined || isPromotionPlan(row.promotion_plan)) &&
    [
      "dayOffset",
      "hour",
      "duration",
      "price",
      "views",
      "saves",
      "ticket_clicks",
    ].every((key) => typeof row[key] === "number" && Number.isFinite(row[key]))
  );
}
export async function getEventCatalog(): Promise<EventCatalog> {
  if (process.env.NODE_ENV !== "development")
    return { events: [], preview: false, unavailable: true };
  try {
    const folder = path.join(process.cwd(), "dev", "fixtures");
    const rows: unknown = JSON.parse(
      await readFile(path.join(folder, "events.json"), "utf8"),
    );
    if (!Array.isArray(rows) || !rows.every(validFixture))
      throw new Error("Invalid development fixtures");
    const events = await Promise.all(
      rows.map(async ({ dayOffset, hour, duration, image_file, ...event }) => {
        const start = new TZDate(
          addDays(chicagoDay(), dayOffset).getTime(),
          EVENT_TIME_ZONE,
        );
        start.setHours(hour, 0, 0, 0);
        const image = await readFile(path.join(folder, "images", image_file));
        return {
          ...event,
          start_time: start.toISOString(),
          end_time: new Date(
            start.getTime() + duration * 3600000,
          ).toISOString(),
          image_url: `data:image/jpeg;base64,${image.toString("base64")}`,
        };
      }),
    );
    return { events, preview: true, unavailable: false };
  } catch {
    return { events: [], preview: true, unavailable: true };
  }
}
