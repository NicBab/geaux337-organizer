import { TZDate } from "@date-fns/tz";
import { addDays, startOfDay } from "date-fns";

export const EVENT_TIME_ZONE = "America/Chicago";
type DateValue = Date | string | number;
const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: EVENT_TIME_ZONE });
const timeFmt = format({ hour: "numeric", minute: "2-digit" });
const monthDayFmt = format({ month: "short", day: "numeric" });
const shortDayFmt = format({
  weekday: "short",
  month: "short",
  day: "numeric",
});
const longDayFmt = format({ weekday: "long", month: "long", day: "numeric" });
const weekdayFmt = format({ weekday: "long" });
export const chicagoDay = (value: DateValue = new Date()) =>
  startOfDay(new TZDate(new Date(value).getTime(), EVENT_TIME_ZONE));
export function rangeForQuick(quick: string, now = new Date()) {
  const today = chicagoDay(now);
  if (quick === "tonight") {
    const start = new TZDate(today.getTime(), EVENT_TIME_ZONE);
    start.setHours(18, 0, 0, 0);
    return { start, end: addDays(today, 1) };
  }
  if (quick === "tomorrow")
    return { start: addDays(today, 1), end: addDays(today, 2) };
  if (quick === "weekend") {
    const dow = today.getDay();
    const friday = addDays(today, dow === 6 ? -1 : dow === 0 ? -2 : 5 - dow);
    return { start: friday, end: addDays(friday, 3) };
  }
  return { start: today, end: addDays(today, 1) };
}
export function rangeForDate(date: Date) {
  // Calendar input represents the chosen civil date, not an instant.
  const start = new TZDate(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    EVENT_TIME_ZONE,
  );
  return { start, end: addDays(start, 1) };
}
export const formatTime = (value: DateValue) => timeFmt.format(new Date(value));
export const formatMonthDay = (value: DateValue) =>
  monthDayFmt.format(new Date(value));
export const formatShortDay = (value: DateValue) =>
  shortDayFmt.format(new Date(value));
export const formatLongDay = (value: DateValue) =>
  longDayFmt.format(new Date(value));
export const formatWeekday = (value: DateValue) =>
  weekdayFmt.format(new Date(value));
export function dateButtonLabel(quick: string, rangeStart: Date) {
  if (quick === "weekend") return "This weekend";
  if (quick === "today") return `Today, ${formatMonthDay(rangeStart)}`;
  if (quick === "tonight") return `Tonight, ${formatMonthDay(rangeStart)}`;
  if (quick === "tomorrow") return `Tomorrow, ${formatMonthDay(rangeStart)}`;
  return formatShortDay(rangeStart);
}
export function priceLabel(price: number) {
  return price <= 0
    ? "Free"
    : `$${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
export function groupByDay<T extends { start_time: string }>(events: T[]) {
  const groups: { key: number; label: string; events: T[] }[] = [];
  for (const event of events) {
    const key = chicagoDay(event.start_time).getTime();
    const last = groups.at(-1);
    if (last?.key === key) last.events.push(event);
    else
      groups.push({
        key,
        label: formatLongDay(event.start_time),
        events: [event],
      });
  }
  return groups;
}
