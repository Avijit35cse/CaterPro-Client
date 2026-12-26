"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getCustomerBookings, type CustomerBookingFilters } from "@/lib/customer-client";
import type { BookingDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";


const BOOKING_STATUSES = ["", "Pending", "Confirmed", "Rejected", "Cancelled"] as const;
const PROGRESS_STATES = [
  "",
  "Not Applicable",
  "Not Started",
  "Preparation",
  "In Progress",
  "Completed",
] as const;
const PAYMENT_OUTCOMES = ["", "Awaiting Payment", "Paid"] as const;
const PAGE_SIZE = 10;

export default function CustomerBookingsPage() {
  const { role } = useAuth();
  const isCustomer = role === "Customer";
  const [bookingStatus, setBookingStatus] = useState("");
  const [eventProgress, setEventProgress] = useState("");
  const [paymentOutcome, setPaymentOutcome] = useState("");
  const [eventDateFrom, setEventDateFrom] = useState("");
  const [eventDateTo, setEventDateTo] = useState("");
  const [page, setPage] = useState(1);

  const filters: CustomerBookingFilters = {
    ...(bookingStatus ? { bookingStatus } : {}),
    ...(eventProgress ? { eventProgress } : {}),
    ...(paymentOutcome ? { paymentOutcome } : {}),
    ...(eventDateFrom ? { eventDateFrom: `${eventDateFrom}T00:00:00.000Z` } : {}),
    ...(eventDateTo ? { eventDateTo: `${eventDateTo}T23:59:59.999Z` } : {}),
    page,
    limit: PAGE_SIZE,
  };

  const { data, meta, loading, error, reload } = useApiResource<BookingDto[]>(
    () => getCustomerBookings(filters),
    [bookingStatus, eventProgress, paymentOutcome, eventDateFrom, eventDateTo, page],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;

  const pagination = meta?.pagination;
  const total = pagination?.total ?? data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My bookings"
        title="Booking requests and details."
        description="Only your own booking records are returned by the backend. Status, event progress, and payment outcome are displayed separately."
        actions={
          <Link href="/dashboard/customer/packages" className="btn-primary w-fit">
            Explore packages
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-bookings-title" className="space-y-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="customer-bookings-title" className="font-serif text-2xl text-ink">
              Your bookings{!loading && data ? ` (${total})` : ""}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-booking-status" className="field-label">
                Booking status
              </label>
              <select
                id="filter-booking-status"
                className="field-input w-full"
                value={bookingStatus}
                onChange={(event) => {
                  setBookingStatus(event.target.value);
                  setPage(1);
                }}
              >
                {BOOKING_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {value || "All statuses"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-event-progress" className="field-label">
                Event progress
              </label>
              <select
                id="filter-event-progress"
                className="field-input w-full"
                value={eventProgress}
                onChange={(event) => {
                  setEventProgress(event.target.value);
                  setPage(1);
                }}
              >
                {PROGRESS_STATES.map((value) => (
                  <option key={value} value={value}>
                    {value || "All progress"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-payment-outcome" className="field-label">
                Payment outcome
              </label>
              <select
                id="filter-payment-outcome"
                className="field-input w-full"
                value={paymentOutcome}
                onChange={(event) => {
                  setPaymentOutcome(event.target.value);
                  setPage(1);
                }}
              >
                {PAYMENT_OUTCOMES.map((value) => (
                  <option key={value} value={value}>
                    {value || "All outcomes"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-event-date-from" className="field-label">
                Event date from
              </label>
              <input
                id="filter-event-date-from"
                type="date"
                className="field-input w-full"
                value={eventDateFrom}
                onChange={(event) => {
                  setEventDateFrom(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <label htmlFor="filter-event-date-to" className="field-label">
                Event date to
              </label>
              <input
                id="filter-event-date-to"
                type="date"
                className="field-input w-full"
                value={eventDateTo}
                onChange={(event) => {
                  setEventDateTo(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <DashboardLoading label="Loading your bookings..." />
        ) : error ? (
          <DashboardError message={error} onRetry={() => void reload()} />
        ) : (
          <>
            <DataTable
              caption="Customer bookings"
              getRowKey={(booking) => booking.id}
              rows={data ?? []}
              empty="You do not have any bookings matching these filters."
              columns={[
                {
                  key: "package",
                  header: "Package",
                  render: (booking) => (
                    <div>
                      <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                      <p className="text-xs text-ink-muted">{booking.event.eventType}</p>
                    </div>
                  ),
                },
                {
                  key: "date",
                  header: "Event date",
                  render: (booking) => booking.event.eventDate.slice(0, 10),
                },
                {
                  key: "guests",
                  header: "Guest count",
                  render: (booking) => `${booking.pricingSnapshot.guestCount} guests`,
                },
                {
                  key: "total",
                  header: "Total (snapshot)",
                  render: (booking) =>
                    formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
                },
                {
                  key: "status",
                  header: "Booking status",
                  render: (booking) => <StatusBadge label={booking.bookingStatus} />,
                },
                {
                  key: "progress",
                  header: "Event progress",
                  render: (booking) => <StatusBadge label={booking.eventProgress} />,
                },
                {
                  key: "payment",
                  header: "Payment outcome",
                  render: (booking) => <StatusBadge label={booking.bookingPaymentOutcome} />,
                },
                {
                  key: "details",
                  header: "Details",
                  render: (booking) => (
                    <Link
                      href={`/dashboard/customer/bookings/${booking.id}`}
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
                  ? "No bookings to display."
                  : `Showing ${rangeStart}-${rangeEnd} of ${total} bookings.`}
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
      </section>
    </div>
  );
}
