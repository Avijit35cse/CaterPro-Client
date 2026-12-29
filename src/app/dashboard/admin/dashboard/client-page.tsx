"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import {
  DashboardError,
  DashboardLoading,
  DistributionBars,
  MonthlyRevenueChart,
} from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getAdminDashboard, getAdminManagers } from "@/lib/admin-client";
import type { AdminDashboardDto, UserSummaryDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export default function AdminDashboardClientPage() {
  const { role } = useAuth();
  const isAdmin = role === "Admin";
  const dashboard = useApiResource<AdminDashboardDto>(getAdminDashboard, [], isAdmin);
  const managers = useApiResource<UserSummaryDto[]>(
    () => getAdminManagers({ limit: 100 }),
    [],
    isAdmin,
  );
  const managerLabels = useMemo(() => {
    const labels = new Map<string, string>();
    for (const manager of managers.data ?? []) {
      labels.set(
        manager.id,
        manager.businessProfile?.businessName ??
          manager.name ??
          manager.email ??
          manager.id,
      );
    }
    return labels;
  }, [managers.data]);

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;
  if (dashboard.loading) return <DashboardLoading label="Loading platform summary..." />;
  if (dashboard.error) {
    return <DashboardError message={dashboard.error} onRetry={() => void dashboard.reload()} />;
  }
  const data = dashboard.data;
  if (!data) {
    return <DashboardError message="No dashboard data was returned." onRetry={() => void dashboard.reload()} />;
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Platform overview"
        title="Platform-wide activity at a glance."
        description="Revenue Received counts only backend-verified SSLCommerz payments. Failed attempts and completed bookings awaiting payment are tracked separately."
        actions={
          <Link href="/dashboard/admin/bookings" className="btn-primary w-fit">
            View bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="admin-summary-title">
        <h2 id="admin-summary-title" className="mb-4 text-base font-bold text-ink">
          Platform metrics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total customers" value={data.totalCustomers} hint="Registered customers" />
          <SummaryCard label="Total catering managers" value={data.totalManagers} hint="Approved manager accounts" />
          <SummaryCard label="Total packages" value={data.totalPackages} hint="Platform catalog" />
          <SummaryCard label="Total bookings" value={data.totalBookings} hint="All booking records" />
          <SummaryCard label="Completed events" value={data.totalCompletedEvents} hint="Event Progress = Completed" />
          <SummaryCard
            label="Revenue Received"
            value={formatBdt(Number(data.revenueReceived) || 0)}
            hint="Backend-verified successful payments only"
          />
          <SummaryCard
            label="Completed bookings awaiting payment"
            value={data.awaitingPaymentSummary.count}
            hint="Confirmed + Completed with no verified successful payment"
          />
          <SummaryCard
            label="Failed payment attempts"
            value={data.failedAttemptsSummary.count}
            hint="Tracked separately and excluded from Revenue Received"
          />
        </div>
      </section>

      <section aria-labelledby="manager-totals-title" className="space-y-4">
        <div>
          <h2 id="manager-totals-title" className="font-serif text-2xl text-ink">
            Total bookings per Catering Manager
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Backend aggregation groups booking records by managerId.
          </p>
        </div>
        <DataTable
          caption="Bookings grouped by manager"
          getRowKey={(row) => row.managerId}
          rows={data.totalBookingsByManager}
          empty="No manager booking totals are available yet."
          columns={[
            {
              key: "manager",
              header: "Catering manager",
              render: (row) => (
                <div>
                  <p className="font-medium">{managerLabels.get(row.managerId) ?? row.managerId}</p>
                  {managerLabels.has(row.managerId) && (
                    <p className="font-mono text-xs text-ink-muted">{row.managerId}</p>
                  )}
                </div>
              ),
            },
            { key: "bookings", header: "Total bookings", render: (row) => row.totalBookings },
          ]}
        />
        {managers.error && (
          <p className="field-hint" role="status">
            Manager names could not be loaded, so manager IDs are shown instead. {managers.error}
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <DistributionBars title="Booking status distribution" buckets={data.bookingStatusDistribution} />
        <DistributionBars title="Event progress distribution" buckets={data.eventProgressDistribution} />
        <DistributionBars title="Attempt status distribution" buckets={data.attemptStatusDistribution} />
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
