
import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  DEMO_CUSTOMER_BOOKINGS,
  DEMO_CUSTOMER_PAYMENT_ATTEMPTS,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description: "Customer booking and payment summary preview.",
};

export default function CustomerDashboardPage() {
  const bookings = DEMO_CUSTOMER_BOOKINGS;
  const totalBookings = bookings.length;

  const pendingRequests = bookings.filter(
    (booking) => booking.bookingStatus === "Pending",
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Confirmed",
  ).length;

  const completedEvents = bookings.filter(
    (booking) => booking.eventProgress === "Completed",
  ).length;

  const totalPaid = DEMO_CUSTOMER_PAYMENT_ATTEMPTS.filter(
    (attempt) => attempt.attemptStatus === "Paid",
  ).reduce((sum, attempt) => sum + attempt.amount, 0);

  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />

      <DashboardPageHeader
        eyebrow="Customer overview"
        title="Your catering activity at a glance."
        description="Sample metrics and recent booking summaries shown separately for booking status, event progress, and booking payment outcome."
        actions={
          <Link href="/dashboard/customer/bookings" className="btn-primary w-fit">
            View my bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-summary-title">
        <h2
          id="customer-summary-title"
          className="mb-4 text-base font-bold text-ink"
        >
          Demo summary metrics
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            label="Total bookings"
            value={totalBookings}
            hint="Demo booking records"
          />

          <SummaryCard
            label="Pending requests"
            value={pendingRequests}
            hint="Booking Status = Pending"
          />

          <SummaryCard
            label="Confirmed bookings"
            value={confirmedBookings}
            hint="Booking Status = Confirmed"
          />

          <SummaryCard
            label="Completed events"
            value={completedEvents}
            hint="Event Progress = Completed"
          />

          <SummaryCard
            label="Total amount paid"
            value={formatBdt(totalPaid)}
            hint="Backend-verified successful demo payments only"
          />
        </div>
      </section>

      <section
        aria-labelledby="customer-recent-title"
        className="space-y-4"
      >
        <div>
          <h2
            id="customer-recent-title"
            className="font-serif text-2xl text-ink"
          >
            Recent booking summaries
          </h2>

          <p className="mt-1 text-sm text-ink-muted">
            Booking status, event progress, and payment outcome are separate
            fields. Sample BDT amounts come from immutable demo booking-time
            price snapshots.
          </p>
        </div>

        <DataTable
          caption="Demo recent bookings — no live records loaded"
          getRowKey={(booking) => booking.id}
          rows={recentBookings}
          columns={[
            {
              key: "package",
              header: "Package / event",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.packageName}</p>
                  <p className="text-xs text-ink-muted">
                    {booking.eventType}
                  </p>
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
              render: (booking) =>
                formatBdt(booking.totalSnapshotAmount),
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
              key: "action",
              header: "Details",
              render: (booking) => (
                <Link
                  href={`/dashboard/customer/bookings/${booking.id}`}
                  className="font-semibold text-brand hover:underline"
                >
                  View
                </Link>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
