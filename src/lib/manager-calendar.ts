import type { BookingDto } from "@/lib/domain-types";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export type ManagerCalendarView = "month" | "week" | "list";

function parseDay(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year!, (month ?? 1) - 1, date ?? 1));
}

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayIsoDay(now: Date = new Date()): string {
  return isoDay(now);
}

export function addDays(day: string, amount: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return isoDay(date);
}

export function addMonths(day: string, amount: number): string {
  const date = parseDay(day);
  const targetYear = date.getUTCFullYear();
  const targetMonth = date.getUTCMonth() + amount;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return isoDay(
    new Date(Date.UTC(targetYear, targetMonth, Math.min(date.getUTCDate(), lastDayOfTargetMonth))),
  );
}

export function maxIsoDay(first: string, second: string): string {
  return first >= second ? first : second;
}

export function minIsoDay(first: string, second: string): string {
  return first <= second ? first : second;
}

/** Monday-based week start in UTC. */
export function startOfWeek(day: string): string {
  const date = parseDay(day);
  const weekday = date.getUTCDay();
  return addDays(day, weekday === 0 ? -6 : 1 - weekday);
}

export function getWeekDays(day: string): string[] {
  const start = startOfWeek(day);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function getMonthRange(day: string): { readonly start: string; readonly end: string } {
  const date = parseDay(day);
  const start = isoDay(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)));
  const end = isoDay(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)));
  return { start, end };
}

/** 42-cell month grid (six Monday-based weeks), including adjacent-month days. */
export function getMonthGrid(day: string): string[] {
  const { start } = getMonthRange(day);
  const gridStart = startOfWeek(start);
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function isSameMonth(day: string, anchorDay: string): boolean {
  return day.slice(0, 7) === anchorDay.slice(0, 7);
}

export function formatMonthLabel(day: string): string {
  const date = parseDay(day);
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatWeekRange(weekStart: string): string {
  const start = parseDay(weekStart);
  const end = parseDay(addDays(weekStart, 6));
  const startLabel = `${MONTH_NAMES[start.getUTCMonth()]!.slice(0, 3)} ${start.getUTCDate()}`;
  const endLabel = `${MONTH_NAMES[end.getUTCMonth()]!.slice(0, 3)} ${end.getUTCDate()}`;
  if (start.getUTCFullYear() !== end.getUTCFullYear()) {
    return `${startLabel}, ${start.getUTCFullYear()} - ${endLabel}, ${end.getUTCFullYear()}`;
  }
  return `${startLabel} - ${endLabel}, ${start.getUTCFullYear()}`;
}

export function formatEventDate(day: string): string {
  const date = parseDay(day);
  return `${WEEKDAY_NAMES[date.getUTCDay()]!.slice(0, 3)}, ${
    MONTH_NAMES[date.getUTCMonth()]!.slice(0, 3)
  } ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function bookingEventDay(booking: Pick<BookingDto, "event">): string {
  return booking.event.eventDate.slice(0, 10);
}

export function isConfirmedBooking(booking: Pick<BookingDto, "bookingStatus">): boolean {
  return booking.bookingStatus === "Confirmed";
}

export function eventsForDay(
  bookings: readonly BookingDto[],
  day: string,
): readonly BookingDto[] {
  return bookings
    .filter(
      (booking) =>
        isConfirmedBooking(booking) && bookingEventDay(booking) === day,
    )
    .sort((a, b) => a.event.eventType.localeCompare(b.event.eventType));
}

export function confirmedEventsInRange(
  bookings: readonly BookingDto[],
  start: string,
  end: string,
): readonly BookingDto[] {
  return bookings
    .filter((booking) => {
      if (!isConfirmedBooking(booking)) return false;
      const day = bookingEventDay(booking);
      return day >= start && day <= end;
    })
    .sort((a, b) => {
      const dayCompare = bookingEventDay(a).localeCompare(bookingEventDay(b));
      return dayCompare !== 0 ? dayCompare : a.event.eventType.localeCompare(b.event.eventType);
    });
}

export function monthRangeForCalendar(anchorDay: string): { readonly start: string; readonly end: string } {
  return getMonthRange(anchorDay);
}

export function weekRangeForCalendar(anchorDay: string): { readonly start: string; readonly end: string } {
  const days = getWeekDays(anchorDay);
  return { start: days[0]!, end: days[6]! };
}

export function toUtcDayStartIso(day: string): string {
  return `${day}T00:00:00.000Z`;
}

export function toUtcDayEndIso(day: string): string {
  return `${day}T23:59:59.999Z`;
}

export interface ManagerCalendarDateFilters {
  readonly eventDateFrom: string;
  readonly eventDateTo?: string;
}

/**
 * Builds timezone-aware query values for the existing Manager bookings API
 * while keeping all range calculations on UTC calendar dates.
 */
export function getManagerCalendarDateFilters(
  view: ManagerCalendarView,
  anchorDay: string,
  today: string,
): ManagerCalendarDateFilters {
  if (view === "list") {
    return { eventDateFrom: toUtcDayStartIso(today) };
  }

  const range = view === "month"
    ? monthRangeForCalendar(anchorDay)
    : weekRangeForCalendar(anchorDay);
  const eventDateFromDay = maxIsoDay(today, range.start);
  const eventDateToDay = maxIsoDay(eventDateFromDay, range.end);

  return {
    eventDateFrom: toUtcDayStartIso(eventDateFromDay),
    eventDateTo: toUtcDayEndIso(eventDateToDay),
  };
}
