"use client";

import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Customer booking list.",
};

const BOOKING_STATUSES = ["", "Pending", "Confirmed", "Rejected", "Cancelled"] as const;
const PROGRESS_STATES = [
  "",
  "Not Applicable",
  "Not Started",
  "Preparation",
  "In Progress",
  "Completed",
] as const;

export default function CustomerBookingsPage() {
  const { role } = useAuth();
  const isCustomer = role === "Customer";
  const [bookingStatus, setBookingStatus] = useState("");
  const [eventProgress, setEventProgress] = useState("");

  const filters: CustomerBookingFilters = {
    ...(bookingStatus ? { bookingStatus } : {}),
    ...(eventProgress ? { eventProgress } : {}),
    limit: 100,
  };

  const { data, loading, error, reload } = useApiResource<BookingDto[]>(
    () => getCustomerBookings(filters),
    [bookingStatus, eventProgress],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My bookings"
        title="Booking requests and details."
        description="Only your own booking records are returned by the backend. Status, event progress, and payment outcome are displayed separately."
        actions={
          <Link href="/packages" className="btn-primary w-fit">
            Browse packages
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-bookings-title" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="customer-bookings-title" className="font-serif text-2xl text-ink">
            Your bookings{data ? ` (${data.length})` : ""}
          </h2>
          <div className="flex flex-wrap gap-3">
            <div>
              <label htmlFor="filter-booking-status" className="field-label">
                Booking status
              </label>
              <select
                id="filter-booking-status"
                className="field-input min-w-[10rem]"
                value={bookingStatus}
                onChange={(event) => setBookingStatus(event.target.value)}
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
                className="field-input min-w-[10rem]"
                value={eventProgress}
                onChange={(event) => setEventProgress(event.target.value)}
              >
                {PROGRESS_STATES.map((value) => (
                  <option key={value} value={value}>
                    {value || "All progress"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <DashboardLoading label="Loading your bookings..." />
        ) : error ? (
          <DashboardError message={error} onRetry={() => void reload()} />
        ) : (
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
        )}
      </section>
    </div>
  );
}
