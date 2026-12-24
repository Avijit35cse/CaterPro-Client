
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon, SearchIcon } from "@/components/ui/icons";
import { DEMO_MANAGER_BOOKINGS } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export function ManagerBookingsTable() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [progress, setProgress] = useState("All");

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return DEMO_MANAGER_BOOKINGS.filter((booking) => {
      const matchesSearch =
        !query ||
        booking.id.toLowerCase().includes(query) ||
        booking.customerLabel.toLowerCase().includes(query) ||
        booking.packageName.toLowerCase().includes(query);

      const matchesStatus =
        status === "All" || booking.bookingStatus === status;

      const matchesProgress =
        progress === "All" || booking.eventProgress === progress;

      return matchesSearch && matchesStatus && matchesProgress;
    });
  }, [search, status, progress]);

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">
          Search and filters
        </h2>

        <p className="mt-1 text-sm text-ink-muted">
          Find bookings by customer, package, or booking reference.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mgr-search" className="field-label">
              Search bookings
            </label>

            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="mgr-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Customer, package, or ID"
                className="field-input pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mgr-status" className="field-label">
              Booking status
            </label>

            <select
              id="mgr-status"
              className="field-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label htmlFor="mgr-progress" className="field-label">
              Event progress
            </label>

            <select
              id="mgr-progress"
              className="field-input"
              value={progress}
              onChange={(event) => setProgress(event.target.value)}
            >
              <option value="All">All progress states</option>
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
            Showing {filteredBookings.length} of {DEMO_MANAGER_BOOKINGS.length} bookings
          </p>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearch("");
              setStatus("All");
              setProgress("All");
            }}
          >
            Clear filters
          </button>
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="manager-bookings-title">
        <h2
          id="manager-bookings-title"
          className="font-serif text-2xl text-ink"
        >
          Manager bookings ({filteredBookings.length})
        </h2>

        <DataTable
          caption="Demo manager bookings — filtered by the current demo manager"
          getRowKey={(booking) => booking.id}
          rows={filteredBookings}
          empty="No bookings match your search or selected filters."
          columns={[
            {
              key: "customer",
              header: "Customer",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.customerLabel}</p>
                  <p className="text-xs text-ink-muted">{booking.id}</p>
                </div>
              ),
            },
            {
              key: "package",
              header: "Package / event",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.packageName}</p>
                  <p className="text-xs text-ink-muted">{booking.eventType}</p>
                </div>
              ),
            },
            {
              key: "date",
              header: "Event date",
              render: (booking) => booking.eventDate,
            },
            {
              key: "guests",
              header: "Guests",
              render: (booking) => booking.guestCount,
            },
            {
              key: "total",
              header: "Snapshot total",
              render: (booking) => formatBdt(booking.totalSnapshotAmount),
            },
            {
              key: "status",
              header: "Booking status",
              render: (booking) => (
                <StatusBadge label={booking.bookingStatus} />
              ),
            },
            {
              key: "progress",
              header: "Event progress",
              render: (booking) => (
                <StatusBadge label={booking.eventProgress} />
              ),
            },
            {
              key: "payment",
              header: "Payment outcome",
              render: (booking) => (
                <StatusBadge label={booking.paymentOutcome} />
              ),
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

        <p className="field-hint">
          Prices and totals are read-only. No quotation, negotiation, or
          manual price override control is provided.
        </p>
      </section>
    </div>
  );
}
