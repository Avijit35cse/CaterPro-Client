
import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  DEMO_MANAGER_BOOKINGS,
  DEMO_MANAGER_PACKAGES,
  DEMO_MANAGER_PAYMENT_ATTEMPTS,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Manager Dashboard",
  description: "Catering manager operational and revenue summary preview.",
};

export default function ManagerDashboardPage() {
  const totalPackages = DEMO_MANAGER_PACKAGES.length;
  const totalBookings = DEMO_MANAGER_BOOKINGS.length;

  const confirmed = DEMO_MANAGER_BOOKINGS.filter(
    (booking) => booking.bookingStatus === "Confirmed",
  ).length;

  const completed = DEMO_MANAGER_BOOKINGS.filter(
    (booking) => booking.eventProgress === "Completed",
  ).length;

  const revenueReceived = DEMO_MANAGER_PAYMENT_ATTEMPTS.filter(
    (attempt) => attempt.attemptStatus === "Paid",
  ).reduce((sum, attempt) => sum + attempt.amount, 0);

  const failedAttempts = DEMO_MANAGER_PAYMENT_ATTEMPTS.filter(
    (attempt) => attempt.attemptStatus === "Failed",
  ).length;

  const awaitingPayment = DEMO_MANAGER_BOOKINGS.filter(
    (booking) =>
      booking.bookingStatus === "Confirmed" &&
      booking.eventProgress === "Completed" &&
      booking.paymentOutcome !== "Paid (verified demo)",
  );

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />

      <DashboardPageHeader
        eyebrow="Manager overview"
        title="Your catering operations at a glance."
        description="Revenue Received counts only backend-verified successful payments. Failed attempts and completed events awaiting payment are shown separately."
        actions={
          <Link href="/dashboard/manager/bookings" className="btn-primary w-fit">
            Review bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="manager-summary-title">
        <h2
          id="manager-summary-title"
          className="mb-4 text-base font-bold text-ink"
        >
          Demo summary metrics
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            label="Total packages"
            value={totalPackages}
            hint="Demo manager-owned catalog"
          />

          <SummaryCard
            label="Total booking requests"
            value={totalBookings}
            hint="Demo own-package bookings"
          />

          <SummaryCard
            label="Confirmed bookings"
            value={confirmed}
            hint="Booking Status = Confirmed"
          />

          <SummaryCard
            label="Completed events"
            value={completed}
            hint="Event Progress = Completed"
          />

          <SummaryCard
            label="Revenue Received"
            value={formatBdt(revenueReceived)}
            hint="Backend-verified successful payments only"
          />

          <SummaryCard
            label="Awaiting payment"
            value={awaitingPayment.length}
            hint={`Completed events with no verified payment · ${failedAttempts} failed demo attempt(s) excluded from revenue`}
          />
        </div>
      </section>

      <section aria-labelledby="awaiting-title" className="space-y-4">
        <div>
          <h2
            id="awaiting-title"
            className="font-serif text-2xl text-ink"
          >
            Completed events awaiting payment
          </h2>

          <p className="mt-1 text-sm text-ink-muted">
            Confirmed + Completed bookings with no verified successful
            payment. Failed attempts do not clear this list.
          </p>
        </div>

        <DataTable
          caption="Demo awaiting-payment view"
          getRowKey={(booking) => booking.id}
          rows={awaitingPayment}
          empty="No completed demo bookings are awaiting payment."
          columns={[
            {
              key: "booking",
              header: "Booking",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.packageName}</p>
                  <p className="text-xs text-ink-muted">
                    {booking.id} · {booking.customerLabel}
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
              key: "total",
              header: "Snapshot total",
              render: (booking) =>
                formatBdt(booking.totalSnapshotAmount),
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
                  className="font-semibold text-brand hover:underline"
                >
                  Open
                </Link>
              ),
            },
          ]}
        />
      </section>

      <section
        aria-labelledby="manager-recent-title"
        className="space-y-4"
      >
        <h2
          id="manager-recent-title"
          className="font-serif text-2xl text-ink"
        >
          Recent booking requests
        </h2>

        <DataTable
          caption="Demo manager booking requests — status, progress, and payment shown separately"
          getRowKey={(booking) => booking.id}
          rows={DEMO_MANAGER_BOOKINGS.slice(0, 5)}
          columns={[
            {
              key: "booking",
              header: "Package / customer",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.packageName}</p>
                  <p className="text-xs text-ink-muted">
                    {booking.customerLabel}
                  </p>
                </div>
              ),
            },
            {
              key: "event",
              header: "Event type",
              render: (booking) => booking.eventType,
            },
            {
              key: "date",
              header: "Event date",
              render: (booking) => booking.eventDate,
            },
            {
              key: "total",
              header: "Immutable total",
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
          ]}
        />

        <p className="field-hint">
          Managers cannot mark payments as paid or modify booking price
          snapshots.
        </p>
      </section>
    </div>
  );
}
