"use client";

import type { Metadata } from "next";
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
import { getCustomerDashboard } from "@/lib/customer-client";
import type { CustomerDashboardDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description: "Customer booking and payment summary.",
};

export default function CustomerDashboardPage() {
  const { role } = useAuth();
  const isCustomer = role === "Customer";
  const { data, loading, error, reload } = useApiResource<CustomerDashboardDto>(
    getCustomerDashboard,
    [],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;
  if (loading) return <DashboardLoading label="Loading your booking summary..." />;
  if (error) return <DashboardError message={error} onRetry={() => void reload()} />;
  if (!data) return <DashboardError message="No dashboard data was returned." onRetry={() => void reload()} />;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Customer overview"
        title="Your catering activity at a glance."
        description="Booking status, event progress, and verified payment totals are loaded directly from your account."
        actions={
          <Link href="/dashboard/customer/bookings" className="btn-primary w-fit">
            View my bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-summary-title">
        <h2 id="customer-summary-title" className="mb-4 text-base font-bold text-ink">
          Summary metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <SummaryCard label="Total bookings" value={data.totalBookings} hint="Your booking requests" />
          <SummaryCard label="Pending requests" value={data.pendingRequests} hint="Booking Status = Pending" />
          <SummaryCard label="Confirmed bookings" value={data.confirmedBookings} hint="Booking Status = Confirmed" />
          <SummaryCard label="Completed events" value={data.completedEvents} hint="Event Progress = Completed" />
          <SummaryCard
            label="Total amount paid"
            value={formatBdt(Number(data.totalAmountPaid) || 0)}
            hint="Backend-verified payments only"
          />
        </div>
      </section>

      <section aria-labelledby="customer-recent-title" className="space-y-4">
        <div>
          <h2 id="customer-recent-title" className="font-serif text-2xl text-ink">
            Recent booking summaries
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Booking status, event progress, and payment outcome are separate fields.
          </p>
        </div>

        <DataTable
          caption="Recent bookings"
          getRowKey={(booking) => booking.id}
          rows={data.recentBookings}
          empty="You have not submitted any booking requests yet."
          columns={[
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
            {
              key: "date",
              header: "Event date",
              render: (booking) => booking.event.eventDate.slice(0, 10),
            },
            {
              key: "guests",
              header: "Guests",
              render: (booking) => booking.pricingSnapshot.guestCount,
            },
            {
              key: "total",
              header: "Snapshot total",
              render: (booking) => formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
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

      <div className="grid gap-6 lg:grid-cols-2">
        <DistributionBars
          title="Booking status distribution"
          buckets={data.bookingStatusDistribution}
        />
        <DistributionBars
          title="Event progress distribution"
          buckets={data.eventProgressDistribution}
        />
      </div>
      <MonthlyRevenueChart buckets={data.monthlyRevenue} />
    </div>
  );
}
