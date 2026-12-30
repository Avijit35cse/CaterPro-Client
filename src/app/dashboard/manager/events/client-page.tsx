"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { BookingDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import {
  addDays,
  addMonths,
  confirmedEventsInRange,
  eventsForDay,
  formatEventDate,
  formatMonthLabel,
  formatWeekRange,
  getMonthGrid,
  getMonthRange,
  getWeekDays,
  isSameMonth,
  maxIsoDay,
  startOfWeek,
  todayIsoDay,
  type ManagerCalendarView,
} from "@/lib/manager-calendar";
import { getManagerBookings } from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 10;
const EVENT_PROGRESS_FILTERS = [
  "",
  "Not Started",
  "Preparation",
  "In Progress",
  "Completed",
] as const;
const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function EventSummary({ booking }: { readonly booking: BookingDto }) {
  return (
    <div className="min-w-0 space-y-1 text-sm">
      <p className="font-semibold text-ink">
        {booking.event.eventType} · {booking.packageSnapshot.packageName}
      </p>
      <p className="text-xs text-ink-muted">
        {formatEventDate(booking.event.eventDate.slice(0, 10))} ·{" "}
        {booking.customerSnapshot?.name ?? "Customer reference unavailable"} ·{" "}
        {booking.pricingSnapshot.guestCount} guests
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <StatusBadge label={booking.bookingStatus} />
        <span>{booking.bookingReference}</span>
        <span>{booking.event.location}</span>
      </div>
    </div>
  );
}

export default function ManagerEventsClientPage() {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const today = todayIsoDay();
  const [eventProgress, setEventProgress] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ManagerCalendarView>("month");
  const [anchorDay, setAnchorDay] = useState(today);

  const monthRange = getMonthRange(anchorDay);
  const weekDays = getWeekDays(anchorDay);
  const weekStart = weekDays[0]!;
  const weekEnd = weekDays[6]!;
  const calendarRange =
    view === "month"
      ? monthRange
      : view === "week"
        ? { start: weekStart, end: weekEnd }
        : null;
  const queryFrom = maxIsoDay(today, calendarRange?.start ?? today);
  const queryTo = maxIsoDay(queryFrom, calendarRange?.end ?? today);

  const events = useApiResource<BookingDto[]>(
    () =>
      getManagerBookings({
        bookingStatus: "Confirmed",
        ...(eventProgress ? { eventProgress } : {}),
        eventDateFrom: view === "list" ? today : queryFrom,
        ...(view === "list"
          ? { page, limit: PAGE_SIZE }
          : { eventDateTo: queryTo, page: 1, limit: 100 }),
      }),
    [eventProgress, page, view, anchorDay, today, queryFrom, queryTo],
    isManager,
  );

  if (!isManager) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const pagination = events.meta?.pagination;
  const total = pagination?.total ?? events.data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);
  const monthDays = getMonthGrid(anchorDay);
  const monthEvents = confirmedEventsInRange(events.data ?? [], monthRange.start, monthRange.end);
  const weekEvents = confirmedEventsInRange(events.data ?? [], weekStart, weekEnd);
  const calendarEventCount =
    view === "month" ? monthEvents.length : view === "week" ? weekEvents.length : null;
  const displayedTotal = calendarEventCount ?? total;

  function handleViewChange(nextView: ManagerCalendarView) {
    setView(nextView);
    setPage(1);
  }

  function shiftPeriod(direction: -1 | 1) {
    if (view === "month") {
      setAnchorDay((current) => addMonths(current, direction));
    } else if (view === "week") {
      setAnchorDay((current) => addDays(current, direction * 7));
    }
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Confirmed events"
        title="Confirmed events, clearly tracked."
        description="Upcoming confirmed bookings assigned to your packages. Use month, week, or list view; open an event to view its full booking details and available progress actions."
        actions={
          <Link href="/dashboard/manager/bookings" className="btn-secondary w-fit">
            View all bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="manager-events-filter-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="manager-events-filter-title" className="text-base font-bold text-ink">
              Calendar and filters
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Only Confirmed bookings are shown. Event dates use UTC calendar dates from the
              booking record.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:w-56">
              <label htmlFor="manager-event-progress" className="field-label">
                Event progress
              </label>
              <select
                id="manager-event-progress"
                className="field-input"
                value={eventProgress}
                onChange={(event) => {
                  setEventProgress(event.target.value);
                  setPage(1);
                }}
              >
                {EVENT_PROGRESS_FILTERS.map((value) => (
                  <option key={value} value={value}>
                    {value || "All progress states"}
                  </option>
                ))}
              </select>
            </div>
            <div role="group" aria-label="Calendar view" className="flex gap-2">
              {(["month", "week", "list"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={view === option}
                  className={view === option ? "btn-primary" : "btn-secondary"}
                  onClick={() => handleViewChange(option)}
                >
                  {option === "month" ? "Month" : option === "week" ? "Week" : "List"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
          {events.loading
            ? "Loading confirmed events..."
            : displayedTotal === 0
              ? "No upcoming confirmed events match this filter."
              : view === "list"
                ? `Showing ${rangeStart}-${rangeEnd} of ${total} upcoming confirmed event(s).`
                : `${displayedTotal} upcoming confirmed event(s) in this period.`}
        </p>
      </section>

      {view === "month" || view === "week" ? (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="manager-calendar-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#DE6F6F]">
                {view === "month" ? "Month view" : "Week view"}
              </p>
              <h2 id="manager-calendar-title" className="mt-1 font-serif text-2xl text-ink">
                {view === "month"
                  ? formatMonthLabel(anchorDay)
                  : formatWeekRange(startOfWeek(anchorDay))}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => shiftPeriod(-1)}>
                Previous
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setAnchorDay(today)}
              >
                Today
              </button>
              <button type="button" className="btn-secondary" onClick={() => shiftPeriod(1)}>
                Next
              </button>
            </div>
          </div>

          {events.loading ? (
            <div className="mt-6">
              <DashboardLoading label="Loading calendar..." />
            </div>
          ) : events.error ? (
            <div className="mt-6">
              <DashboardError message={events.error} onRetry={() => void events.reload()} />
            </div>
          ) : view === "month" ? (
            <>
              <div className="mt-6 grid grid-cols-7 gap-1.5" role="grid" aria-label={`Confirmed events for ${formatMonthLabel(anchorDay)}`}>
                {WEEKDAY_HEADERS.map((label) => (
                  <div key={label} className="px-1 py-2 text-center text-[0.65rem] font-bold uppercase tracking-[0.12em] text-ink-muted" role="columnheader">
                    {label}
                  </div>
                ))}
                {monthDays.map((day) => {
                  const dayEvents = eventsForDay(events.data ?? [], day);
                  const inMonth = isSameMonth(day, anchorDay);
                  const isToday = day === today;
                  return (
                    <div
                      key={day}
                      role="gridcell"
                      aria-label={`${day}${isToday ? " today" : ""}`}
                      className={`min-h-24 min-w-0 rounded-xl border p-1.5 ${
                        inMonth
                          ? "border-[#DBD4C2] bg-white"
                          : "border-[#DBD4C2]/50 bg-[#F8F1E5]/50 text-ink-muted"
                      } ${isToday ? "ring-2 ring-[#F3AE58]" : ""}`}
                    >
                      <div className="flex items-center justify-between gap-1 px-0.5">
                        <span className={`text-xs font-bold ${inMonth ? "text-ink" : "text-ink-muted/60"}`}>
                          {Number(day.slice(8, 10))}
                        </span>
                        {isToday ? <span className="text-[0.55rem] font-bold uppercase text-brand">Today</span> : null}
                      </div>
                      <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 2).map((booking) => (
                          <Link
                            key={booking.id}
                            href={`/dashboard/manager/bookings/${booking.id}`}
                            className="block truncate rounded-md bg-[#FCE9D2] px-1.5 py-1 text-[0.62rem] font-semibold text-[#442E13] hover:bg-[#F3AE58]"
                            title={`${booking.event.eventType} · ${booking.customerSnapshot?.name ?? "Customer"} · ${booking.pricingSnapshot.guestCount} guests`}
                          >
                            {booking.event.eventType}
                          </Link>
                        ))}
                        {dayEvents.length > 2 ? (
                          <p className="px-1 text-[0.58rem] text-ink-muted">+{dayEvents.length - 2} more</p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-3">
                <h3 className="font-serif text-xl text-ink">Events this month</h3>
                {monthEvents.length === 0 ? (
                  <p className="status-note">No upcoming confirmed events in this month.</p>
                ) : (
                  <ul className="grid gap-3">
                    {monthEvents.map((booking) => (
                      <li key={booking.id} className="rounded-xl border border-[#DBD4C2] bg-[#F8F1E5] p-4">
                        <Link href={`/dashboard/manager/bookings/${booking.id}`} className="block hover:opacity-80">
                          <EventSummary booking={booking} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {weekDays.map((day) => {
                const dayEvents = eventsForDay(events.data ?? [], day);
                return (
                  <div key={day} className="rounded-xl border border-[#DBD4C2] bg-[#F8F1E5] p-3">
                    <div className="flex items-center justify-between gap-2 border-b border-[#DBD4C2] pb-2">
                      <p className="text-xs font-bold text-ink">{formatEventDate(day)}</p>
                      {day === today ? <span className="text-[0.58rem] font-bold uppercase text-brand">Today</span> : null}
                    </div>
                    {dayEvents.length === 0 ? (
                      <p className="mt-3 text-xs text-ink-muted">No confirmed events.</p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {dayEvents.map((booking) => (
                          <li key={booking.id} className="rounded-lg border border-[#DBD4C2] bg-white p-3">
                            <Link href={`/dashboard/manager/bookings/${booking.id}`} className="block hover:opacity-80">
                              <EventSummary booking={booking} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4" aria-labelledby="manager-events-title">
          <h2 id="manager-events-title" className="font-serif text-2xl text-ink">
            Confirmed events{!events.loading && events.data ? ` (${total})` : ""}
          </h2>

          {events.loading ? (
            <DashboardLoading label="Loading confirmed events..." />
          ) : events.error ? (
            <DashboardError message={events.error} onRetry={() => void events.reload()} />
          ) : (
            <>
              <DataTable
                caption="Upcoming confirmed bookings assigned to your packages"
                getRowKey={(booking) => booking.id}
                rows={events.data ?? []}
                empty="No upcoming confirmed events match this filter."
                columns={[
                  {
                    key: "event",
                    header: "Event",
                    render: (booking) => (
                      <div>
                        <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                        <p className="text-xs text-ink-muted">
                          {booking.event.eventType} · {booking.bookingReference}
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "customer",
                    header: "Customer",
                    render: (booking) => (
                      <span>{booking.customerSnapshot?.name ?? "Customer details unavailable"}</span>
                    ),
                  },
                  {
                    key: "schedule",
                    header: "Date and location",
                    render: (booking) => (
                      <div>
                        <p className="font-medium">{booking.event.eventDate.slice(0, 10)}</p>
                        <p className="text-xs text-ink-muted">{booking.event.location}</p>
                      </div>
                    ),
                  },
                  {
                    key: "guests",
                    header: "Guests",
                    render: (booking) => booking.pricingSnapshot.guestCount,
                  },
                  {
                    key: "total",
                    header: "Snapshot total",
                    render: (booking) =>
                      formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
                  },
                  {
                    key: "progress",
                    header: "Event progress",
                    render: (booking) => <StatusBadge label={booking.eventProgress} />,
                  },
                  {
                    key: "details",
                    header: "Details",
                    render: (booking) => (
                      <Link
                        href={`/dashboard/manager/bookings/${booking.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      >
                        Open
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    ),
                  },
                ]}
              />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-ink-muted">
                  {total === 0
                    ? "No upcoming confirmed events to display."
                    : `Showing ${rangeStart}-${rangeEnd} of ${total} upcoming confirmed events.`}
                </p>
                {totalPages > 1 && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={page <= 1}
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                    >
                      Previous
                    </button>
                    <span className="text-sm text-ink-muted">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={page >= totalPages}
                      onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <p className="field-hint">
            Booking status and event progress are tracked separately. Calendar navigation does
            not change booking dates, status, or payment state.
          </p>
        </section>
      )}
    </div>
  );
}
