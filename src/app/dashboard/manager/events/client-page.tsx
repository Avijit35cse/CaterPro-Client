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

export default function ManagerEventsClientPage() {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const [eventProgress, setEventProgress] = useState("");
  const [page, setPage] = useState(1);

  const events = useApiResource<BookingDto[]>(
    () =>
      getManagerBookings({
        bookingStatus: "Confirmed",
        ...(eventProgress ? { eventProgress } : {}),
        page,
        limit: PAGE_SIZE,
      }),
    [eventProgress, page],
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

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Confirmed events"
        title="Confirmed events, clearly tracked."
        description="Confirmed bookings assigned to your packages, with their current event progress. Open an event to view its full booking details and available progress actions."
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
              Filter events
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              All listed bookings are Confirmed. Filter by the event progress recorded by the
              backend.
            </p>
          </div>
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
        </div>
        <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
          {events.loading
            ? "Loading confirmed events..."
            : total === 0
              ? "No confirmed events match this filter."
              : `Showing ${rangeStart}-${rangeEnd} of ${total} confirmed event(s).`}
        </p>
      </section>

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
              caption="Confirmed bookings assigned to your packages"
              getRowKey={(booking) => booking.id}
              rows={events.data ?? []}
              empty="No confirmed events match this filter."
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
                  ? "No confirmed events to display."
                  : `Showing ${rangeStart}-${rangeEnd} of ${total} confirmed events.`}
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
          Booking status and event progress are tracked separately. Event progress actions remain
          available only from the booking details page.
        </p>
      </section>
    </div>
  );
}
