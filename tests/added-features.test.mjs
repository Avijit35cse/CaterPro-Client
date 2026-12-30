import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeContactFormValues,
  validateContactForm,
} from "../src/lib/contact-form-validation.ts";
import { normalizeCaterManagerBusinessName } from "../src/lib/business-branding.ts";
import {
  addMonths,
  confirmedEventsInRange,
  eventsForDay,
  getManagerCalendarDateFilters,
  getMonthGrid,
  getWeekDays,
  startOfWeek,
  weekRangeForCalendar,
} from "../src/lib/manager-calendar.ts";
import { isWishlistPackageSaved } from "../src/lib/wishlist-state.ts";

test("contact form validates required fields and email format", () => {
  const empty = validateContactForm({ name: "", email: "", subject: "", message: "" });
  assert.equal(Boolean(empty.name), true);
  assert.equal(Boolean(empty.email), true);
  assert.equal(Boolean(empty.subject), true);
  assert.equal(Boolean(empty.message), true);

  const invalidEmail = validateContactForm({
    name: "Customer",
    email: "not-an-email",
    subject: "Question",
    message: "Hello",
  });
  assert.equal(invalidEmail.email, "Enter a valid email address.");

  const valid = validateContactForm({
    name: " Customer ",
    email: " Customer@Example.com ",
    subject: " Question ",
    message: " Hello ",
  });
  assert.deepEqual(valid, {});
  assert.deepEqual(
    normalizeContactFormValues({
      name: " Customer ",
      email: " Customer@Example.com ",
      subject: " Question ",
      message: " Hello ",
    }),
    {
      name: "Customer",
      email: "customer@example.com",
      subject: "Question",
      message: "Hello",
    },
  );
});

test("legacy package business name is normalized only on exact match", () => {
  assert.equal(normalizeCaterManagerBusinessName("CaterManger"), "CaterPro CaterManager");
  assert.equal(normalizeCaterManagerBusinessName("Catering Co"), "Catering Co");
});

test("wishlist saved check matches package ids", () => {
  const items = [
    { packageId: "p1", savedAt: "2026-12-31T00:00:00.000Z", package: null },
    { packageId: "p2", savedAt: "2026-12-31T00:00:00.000Z", package: null },
  ];
  assert.equal(isWishlistPackageSaved(items, "p2"), true);
  assert.equal(isWishlistPackageSaved(items, "p3"), false);
});

test("manager calendar builds UTC month and week ranges", () => {
  assert.equal(startOfWeek("2026-12-31"), "2026-12-28");
  assert.deepEqual(getWeekDays("2026-12-31"), [
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
  assert.equal(getMonthGrid("2026-12-31").length, 42);
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.deepEqual(weekRangeForCalendar("2026-12-31"), {
    start: "2026-12-28",
    end: "2027-01-03",
  });
});

test("manager calendar query filters use timezone-aware UTC ranges for month, week, and list views", () => {
  const today = "2026-12-31";

  assert.deepEqual(getManagerCalendarDateFilters("month", today, today), {
    eventDateFrom: "2026-12-31T00:00:00.000Z",
    eventDateTo: "2026-12-31T23:59:59.999Z",
  });
  assert.deepEqual(getManagerCalendarDateFilters("week", today, today), {
    eventDateFrom: "2026-12-31T00:00:00.000Z",
    eventDateTo: "2027-01-03T23:59:59.999Z",
  });
  assert.deepEqual(getManagerCalendarDateFilters("list", today, today), {
    eventDateFrom: "2026-12-31T00:00:00.000Z",
  });

  assert.deepEqual(
    getManagerCalendarDateFilters("month", addMonths(today, 1), today),
    {
      eventDateFrom: "2027-01-01T00:00:00.000Z",
      eventDateTo: "2027-01-31T23:59:59.999Z",
    },
  );
  assert.deepEqual(
    getManagerCalendarDateFilters("week", "2027-01-07", today),
    {
      eventDateFrom: "2027-01-04T00:00:00.000Z",
      eventDateTo: "2027-01-10T23:59:59.999Z",
    },
  );
});

test("manager calendar previous navigation stays clamped to today and API query values keep UTC dates", () => {
  const today = "2026-12-31";
  const previousMonth = addMonths(today, -1);
  const previousMonthFilters = getManagerCalendarDateFilters("month", previousMonth, today);
  assert.deepEqual(previousMonthFilters, {
    eventDateFrom: "2026-12-31T00:00:00.000Z",
    eventDateTo: "2026-12-31T23:59:59.999Z",
  });

  const nextMonthFilters = getManagerCalendarDateFilters("month", "2027-01-31", today);
  const params = new URLSearchParams(nextMonthFilters);
  const isoDateTimeWithZone = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  assert.equal(params.get("eventDateFrom"), "2027-01-01T00:00:00.000Z");
  assert.equal(params.get("eventDateTo"), "2027-01-31T23:59:59.999Z");
  assert.match(params.get("eventDateFrom") ?? "", isoDateTimeWithZone);
  assert.match(params.get("eventDateTo") ?? "", isoDateTimeWithZone);
});

test("manager calendar includes only confirmed events in range and day buckets", () => {
  const bookings = [
    { bookingStatus: "Confirmed", event: { eventDate: "2027-01-02T00:00:00.000Z", eventType: "Wedding" } },
    { bookingStatus: "Pending", event: { eventDate: "2027-01-02T00:00:00.000Z", eventType: "Pending Event" } },
    { bookingStatus: "Cancelled", event: { eventDate: "2027-01-03T00:00:00.000Z", eventType: "Cancelled Event" } },
    { bookingStatus: "Confirmed", event: { eventDate: "2027-02-10T00:00:00.000Z", eventType: "Corporate" } },
  ];
  const inRange = confirmedEventsInRange(bookings, "2027-01-01", "2027-01-01");
  assert.deepEqual(inRange, []);
  const week = confirmedEventsInRange(bookings, "2026-12-28", "2027-01-03");
  assert.equal(week.length, 1);
  assert.equal(week[0].event.eventType, "Wedding");
  assert.equal(eventsForDay(bookings, "2027-01-02").length, 1);
  assert.equal(eventsForDay(bookings, "2027-01-03").length, 0);
});
