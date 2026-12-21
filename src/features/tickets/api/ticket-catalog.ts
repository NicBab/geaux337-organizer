import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { TZDate } from "@date-fns/tz";
import { addDays } from "date-fns";
import { chicagoDay, EVENT_TIME_ZONE } from "@/lib/dates";
import type {
  Admission,
  CheckInEvent,
  SalesCatalog,
  StaffCatalog,
} from "../tickets.types";

type EventFixture = Omit<CheckInEvent, "startsAt"> & {
  dayOffset: number;
  hour: number;
  priceCents: number;
  platformFeeCents: number;
};
type OrganizationFixture = {
  id: string;
  name: string;
  ownerPreview: boolean;
  events: EventFixture[];
};
function isAdmission(value: unknown): value is Admission {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.code === "string" &&
    /^GEAUX-PREVIEW-[A-Z0-9]+$/.test(row.code) &&
    (row.status === "valid" ||
      row.status === "used" ||
      row.status === "refunded") &&
    (row.checkedInAt === undefined || typeof row.checkedInAt === "string")
  );
}
function isEvent(value: unknown): value is EventFixture {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    ["id", "title", "venue"].every((key) => typeof row[key] === "string") &&
    ["dayOffset", "hour", "priceCents", "capacity", "platformFeeCents"].every(
      (key) => typeof row[key] === "number" && Number.isSafeInteger(row[key]),
    ) &&
    typeof row.capacity === "number" &&
    row.capacity > 0 &&
    typeof row.priceCents === "number" &&
    row.priceCents >= 0 &&
    typeof row.platformFeeCents === "number" &&
    row.platformFeeCents >= 0 &&
    Array.isArray(row.tickets) &&
    row.tickets.every(isAdmission) &&
    row.platformFeeCents <=
      row.tickets.filter((ticket) => ticket.status !== "refunded").length *
        row.priceCents &&
    row.tickets.filter((ticket) => ticket.status !== "refunded").length <=
      row.capacity
  );
}
function isOrganization(value: unknown): value is OrganizationFixture {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    typeof row.ownerPreview === "boolean" &&
    Array.isArray(row.events) &&
    row.events.every(isEvent)
  );
}
async function readFixtures() {
  if (process.env.NODE_ENV !== "development") return null;
  try {
    const rows: unknown = JSON.parse(
      await readFile(
        path.join(process.cwd(), "dev", "fixtures", "ticketing.json"),
        "utf8",
      ),
    );
    if (!Array.isArray(rows) || !rows.every(isOrganization)) return null;
    const ids = rows.flatMap((row) => row.events.map((event) => event.id));
    const codes = rows.flatMap((row) =>
      row.events.flatMap((event) => event.tickets.map((ticket) => ticket.code)),
    );
    if (
      new Set(ids).size !== ids.length ||
      new Set(codes).size !== codes.length ||
      new Set(rows.map((row) => row.id)).size !== rows.length ||
      rows.filter((row) => row.ownerPreview).length !== 1
    )
      return null;
    return rows;
  } catch {
    return null;
  }
}
function startsAt(event: EventFixture) {
  const date = new TZDate(
    addDays(chicagoDay(), event.dayOffset).getTime(),
    EVENT_TIME_ZONE,
  );
  date.setHours(event.hour, 0, 0, 0);
  return date.toISOString();
}
export async function getStaffCatalog(): Promise<StaffCatalog> {
  const preview = process.env.NODE_ENV === "development";
  const rows = await readFixtures();
  if (!rows) return { organizations: [], preview, unavailable: true };
  return {
    preview,
    unavailable: false,
    organizations: rows.map(({ id, name, events }) => ({
      id,
      name,
      events: events.map((event) => ({
        id: event.id,
        title: event.title,
        venue: event.venue,
        capacity: event.capacity,
        startsAt: startsAt(event),
        tickets: event.tickets,
      })),
    })),
  };
}
export async function getSalesCatalog(): Promise<SalesCatalog> {
  const preview = process.env.NODE_ENV === "development";
  const rows = await readFixtures();
  const owner = rows?.find((row) => row.ownerPreview);
  if (!owner) return { events: [], preview, unavailable: true };
  return {
    preview,
    unavailable: false,
    organizerName: owner.name,
    events: owner.events.map((event) => {
      const sold = event.tickets.filter(
        (ticket) => ticket.status !== "refunded",
      ).length;
      const refunded = event.tickets.filter(
        (ticket) => ticket.status === "refunded",
      ).length;
      return {
        id: event.id,
        title: event.title,
        venue: event.venue,
        capacity: event.capacity,
        startsAt: startsAt(event),
        sold,
        refunded,
        checkedIn: event.tickets.filter((ticket) => ticket.status === "used")
          .length,
        salesCents: sold * event.priceCents,
        refundedCents: refunded * event.priceCents,
        platformFeeCents: event.platformFeeCents,
      };
    }),
  };
}
