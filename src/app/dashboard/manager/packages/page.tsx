"use client";

import type { Metadata } from "next";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { formatBdt } from "@/lib/format";
import { getManagerPackages } from "@/lib/manager-client";
import type { PackageDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

export const metadata: Metadata = {
  title: "My Packages",
  description: "Catering manager package catalog.",
};

export default function ManagerPackagesPage() {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const resource = useApiResource<PackageDto[]>(
    () => getManagerPackages({ limit: 100 }),
    [],
    isManager,
  );

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My packages"
        title="Your catering package catalog."
        description="Ownership-filtered package list. Manager-controlled availabilityStatus and Admin-controlled visibility are separate fields whose allowed values remain PENDING."
        actions={
          isManager ? (
            <Link href="/dashboard/manager/packages/new" className="btn-primary w-fit">
              Create package
            </Link>
          ) : undefined
        }
      />

      <section aria-labelledby="manager-packages-title" className="space-y-4">
        <h2 id="manager-packages-title" className="font-serif text-2xl text-ink">
          Your packages{resource.data ? ` (${resource.data.length})` : ""}
        </h2>
        {resource.loading ? (
          <DashboardLoading label="Loading your packages..." />
        ) : resource.error ? (
          <DashboardError message={resource.error} onRetry={() => void resource.reload()} />
        ) : (
          <DataTable
            caption="Manager-owned packages"
            getRowKey={(pkg) => pkg.id}
            rows={resource.data ?? []}
            empty="You have not created any packages yet."
            columns={[
              {
                key: "name",
                header: "Package",
                render: (pkg) => (
                  <div>
                    <p className="font-semibold">{pkg.name}</p>
                    <p className="text-xs text-ink-muted">{pkg.shortDescription}</p>
                  </div>
                ),
              },
              {
                key: "price",
                header: "Price per person",
                render: (pkg) => formatBdt(Number(pkg.pricePerPerson) || 0),
              },
              {
                key: "minGuests",
                header: "Minimum guests",
                render: (pkg) => pkg.minimumGuestCount,
              },
              {
                key: "menu",
                header: "Menu items",
                render: (pkg) => pkg.menuItems.length,
              },
              {
                key: "updated",
                header: "Updated",
                render: (pkg) => pkg.updatedAt.slice(0, 10),
              },
              {
                key: "actions",
                header: "Manage",
                render: (pkg) => (
                  <Link
                    href={`/dashboard/manager/packages/${pkg.id}/edit`}
                    className="font-semibold text-brand hover:underline"
                  >
                    Edit
                  </Link>
                ),
              },
            ]}
          />
        )}
        <p className="field-hint">
          No visibility or availability values are invented. Package price changes apply only to
          future bookings; existing booking snapshots stay immutable.
        </p>
      </section>
    </div>
  );
}
