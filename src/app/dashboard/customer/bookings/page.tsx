
import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { DEMO_CUSTOMER_BOOKINGS } from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Customer booking list preview.",
};

export default function CustomerBookingsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />

      <DashboardPageHeader
        eyebrow="My bookings"
        title="Booking requests and details."
        description="Own booking records only. Booking status, event progress, and payment outcome are displayed separately, with the immutable booking-time snapshot total."
      />

      <section
        aria-labelledby="customer-bookings-title"
        className="space-y-4"
      >
        <h2
          id="customer-bookings-title"
          className="font-serif text-2xl text-ink"
        >
          Demo booking list ({DEMO_CUSTOMER_BOOKINGS.length})
        </h2>

        <DataTable
          caption="Demo customer bookings — ownership-filtered preview"
          getRowKey={(booking) => booking.id}
          rows={DEMO_CUSTOMER_BOOKINGS}
          empty="You do not have any demo bookings."
          columns={[
            {
              key: "package",
              header: "Package",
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
              header: "Guest count",
              render: (booking) => `${booking.guestCount} guests`,
            },
            {
              key: "total",
              header: "Total (snapshot)",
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

        <p className="field-hint">
          This demo uses the current customer&apos;s sample records. In
          production, the backend must independently enforce ownership and
          return only the authenticated customer&apos;s bookings.
        </p>
      </section>
    </div>
  );
}
