"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon, SearchIcon } from "@/components/ui/icons";
import type { BookingDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { getManagerBookings, type ManagerBookingFilters } from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

export function ManagerBookingsTable() {
  const { role } = useAuth();
  const [customerName, setCustomerName] = useState("");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState("");

  const filters: ManagerBookingFilters = {
    ...(customerName.trim() ? { customerName: customerName.trim() } : {}),
    ...(status ? { bookingStatus: status } : {}),
    ...(progress ? { eventProgress: progress } : {}),
    limit: 100,
  };

  const resource = useApiResource<BookingDto[]>(
    () => getManagerBookings(filters),
    [customerName.trim(), status, progress],
    role === "Catering Manager",
  );

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">Search and filters</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Backend-filtered by customer name, booking status, and event progress.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mgr-search" className="field-label">Customer name</label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="mgr-search"
                type="search"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Search by customer name"
                className="field-input pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mgr-status" className="field-label">Booking status</label>
            <select
              id="mgr-status"
              className="field-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label htmlFor="mgr-progress" className="field-label">Event progress</label>
            <select
              id="mgr-progress"
              className="field-input"
              value={progress}
              onChange={(event) => setProgress(event.target.value)}
            >
              <option value="">All progress states</option>
              <option value="Not Applicable">Not Applicable</option>
              <option value="Not Started">Not Started</option>
              <option value="Preparation">Preparation</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted" aria-live="polite">
            Showing {resource.data?.length ?? 0} booking(s)
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setCustomerName("");
              setStatus("");
              setProgress("");
            }}
          >
            Clear filters
          </button>
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="manager-bookings-title">
        <h2 id="manager-bookings-title" className="font-serif text-2xl text-ink">
          Manager bookings
        </h2>

        {resource.loading ? (
          <DashboardLoading label="Loading bookings..." />
        ) : resource.error ? (
          <DashboardError message={resource.error} onRetry={() => void resource.reload()} />
        ) : (
          <DataTable
            caption="Own-package bookings"
            getRowKey={(booking) => booking.id}
            rows={resource.data ?? []}
            empty="No bookings match your filters."
            columns={[
              {
                key: "customer",
                header: "Customer",
                render: (booking) => (
                  <div>
                    <p className="font-semibold">{booking.customerSnapshot?.name ?? "Customer"}</p>
                    <p className="text-xs text-ink-muted">{booking.bookingReference}</p>
                  </div>
                ),
              },
              {
                key: "package",
                header: "Package / event",
                render: (booking) => (
                  <div>
                    <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                    <p className="text-xs text-ink-muted">{booking.event.eventType}</p>
                  </div>
                ),
              },
              { key: "date", header: "Event date", render: (booking) => booking.event.eventDate.slice(0, 10) },
              { key: "guests", header: "Guests", render: (booking) => booking.pricingSnapshot.guestCount },
              {
                key: "total",
                header: "Snapshot total",
                render: (booking) => formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
              },
              { key: "status", header: "Booking status", render: (booking) => <StatusBadge label={booking.bookingStatus} /> },
              { key: "progress", header: "Event progress", render: (booking) => <StatusBadge label={booking.eventProgress} /> },
              { key: "payment", header: "Payment outcome", render: (booking) => <StatusBadge label={booking.bookingPaymentOutcome} /> },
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
        )}

        <p className="field-hint">
          Prices and totals are read-only. No quotation, negotiation, or manual price override
          control is provided.
        </p>
      </section>
    </div>
  );
}
