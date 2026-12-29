"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import {
  DashboardError,
  DashboardLoading,
  DistributionBars,
  MonthlyRevenueChart,
} from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { BookingDto, ManagerDashboardDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { getManagerBookings, getManagerDashboard } from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";


export default function ManagerDashboardPage() {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const dashboard = useApiResource<ManagerDashboardDto>(
    getManagerDashboard,
    [],
    isManager,
  );
  const bookings = useApiResource<BookingDto[]>(
    () => getManagerBookings({ limit: 100 }),
    [],
    isManager,
  );

  if (!isManager) return <DashboardLoading label="Confirming your role..." />;
  if (dashboard.loading) return <DashboardLoading label="Loading your operations summary..." />;
  if (dashboard.error) {
    return <DashboardError message={dashboard.error} onRetry={() => void dashboard.reload()} />;
  }
  const data = dashboard.data;
  if (!data) {
    return <DashboardError message="No dashboard data was returned." onRetry={() => void dashboard.reload()} />;
  }

  const awaitingPayment = (bookings.data ?? []).filter(
    (booking) =>
      booking.bookingStatus === "Confirmed" &&
      booking.eventProgress === "Completed" &&
      booking.bookingPaymentOutcome !== "Paid",
  );

  return (
    <div className="space-y-8">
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
        <h2 id="manager-summary-title" className="mb-4 text-base font-bold text-ink">
          Summary metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total packages" value={data.totalPackages} hint="Your catalog" />
          <SummaryCard label="Total booking requests" value={data.totalBookingRequests} hint="Own-package bookings" />
          <SummaryCard label="Confirmed bookings" value={data.confirmedBookings} hint="Booking Status = Confirmed" />
          <SummaryCard label="Completed events" value={data.completedEvents} hint="Event Progress = Completed" />
          <SummaryCard
            label="Revenue Received"
            value={formatBdt(Number(data.revenueReceived) || 0)}
            hint="Backend-verified successful payments only"
          />
          <SummaryCard
            label="Successful transactions"
            value={data.paymentSummary.successfulTransactions}
            hint="Backend-verified paid payment attempts"
          />
          <SummaryCard
            label="Failed payment attempts"
            value={data.paymentSummary.failedAttempts}
            hint="Excluded from Revenue Received"
          />
          <SummaryCard
            label="Completed events awaiting payment"
            value={data.completedBookingsAwaitingPayment}
            hint="Confirmed + Completed with no verified successful payment"
          />
        </div>
      </section>

      <section aria-labelledby="recent-bookings-title" className="space-y-4">
        <div>
          <h2 id="recent-bookings-title" className="font-serif text-2xl text-ink">
            Recent assigned bookings
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            The latest booking requests assigned to your packages.
          </p>
        </div>

        <DataTable
          caption="Recent assigned bookings"
          getRowKey={(booking) => booking.id}
          rows={data.recentBookings ?? []}
          empty="No bookings have been assigned to your packages yet."
          columns={[
            {
              key: "booking",
              header: "Booking",
              render: (booking) => (
                <div>
                  <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                  <p className="text-xs text-ink-muted">
                    {booking.bookingReference} · {booking.customerSnapshot?.name ?? "Customer"}
                  </p>
                </div>
              ),
            },
            {
              key: "date",
              header: "Event date",
              render: (booking) => booking.event.eventDate.slice(0, 10),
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

      <section aria-labelledby="awaiting-title" className="space-y-4">
        <div>
          <h2 id="awaiting-title" className="font-serif text-2xl text-ink">
            Completed events awaiting payment
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Confirmed + Completed bookings with no verified successful payment. Failed attempts
            do not clear this list.
          </p>
        </div>

        {bookings.loading ? (
          <DashboardLoading label="Loading awaiting-payment bookings..." />
        ) : bookings.error ? (
          <DashboardError message={bookings.error} onRetry={() => void bookings.reload()} />
        ) : (
          <DataTable
            caption="Awaiting payment"
            getRowKey={(booking) => booking.id}
            rows={awaitingPayment}
            empty="No completed bookings are awaiting payment."
            columns={[
              {
                key: "booking",
                header: "Booking",
                render: (booking) => (
                  <div>
                    <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                    <p className="text-xs text-ink-muted">
                      {booking.bookingReference} · {booking.customerSnapshot?.name ?? "Customer"}
                    </p>
                  </div>
                ),
              },
              { key: "date", header: "Event date", render: (booking) => booking.event.eventDate.slice(0, 10) },
              {
                key: "total",
                header: "Snapshot total",
                render: (booking) => formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
              },
              { key: "progress", header: "Event progress", render: (booking) => <StatusBadge label={booking.eventProgress} /> },
              { key: "payment", header: "Payment outcome", render: (booking) => <StatusBadge label={booking.bookingPaymentOutcome} /> },
              {
                key: "details",
                header: "Details",
                render: (booking) => (
                  <Link href={`/dashboard/manager/bookings/${booking.id}`} className="font-semibold text-brand hover:underline">
                    Open
                  </Link>
                ),
              },
            ]}
          />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <DistributionBars title="Booking status distribution" buckets={data.bookingStatusDistribution} />
        <DistributionBars title="Event progress distribution" buckets={data.eventProgressDistribution} />
        <DistributionBars title="Attempt status distribution" buckets={data.paymentSummary.attemptStatusDistribution} />
        <MonthlyRevenueChart buckets={data.monthlyRevenue} />
      </div>

      <section aria-labelledby="popular-packages-title" className="surface-card p-6">
        <h2 id="popular-packages-title" className="font-serif text-xl text-ink">
          Most booked packages
        </h2>
        {data.popularPackages.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No bookings yet.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {data.popularPackages.map((item) => (
              <li key={item.packageId} className="flex items-center justify-between border-b border-line/70 pb-2">
                <span className="font-medium">{item.packageName}</span>
                <span className="tabular-nums text-ink-muted">{item.bookingCount} booking(s)</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
