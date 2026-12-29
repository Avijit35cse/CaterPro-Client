"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getAdminManagerById } from "@/lib/admin-client";
import type { AdminManagerDetailDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

type AdminManagerDetailPageProps = {
  readonly params: Promise<{ id: string }>;
};

function optionalText(value: string | undefined): string {
  return value?.trim() || "Not provided";
}

function activationLabel(manager: AdminManagerDetailDto): string {
  if (manager.managerActive === true) return "Active";
  if (manager.managerActive === false) return "Inactive";
  return "Not recorded";
}

export default function AdminManagerDetailClientPage({
  params,
}: AdminManagerDetailPageProps) {
  const { role } = useAuth();
  const isAdmin = role === "Admin";

  const manager = useApiResource<AdminManagerDetailDto>(
    async () => {
      const { id } = await params;
      return getAdminManagerById(id);
    },
    [],
    isAdmin,
  );

  if (!isAdmin) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Catering manager"
        title="Manager details."
        description="Review the available manager and business information, activation flag, and the package and booking records returned by the live Admin API."
        actions={
          <Link href="/dashboard/admin/managers" className="btn-secondary w-fit">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to managers
          </Link>
        }
      />

      {manager.loading ? (
        <DashboardLoading label="Loading manager details..." />
      ) : manager.error ? (
        <DashboardError message={manager.error} onRetry={() => void manager.reload()} />
      ) : !manager.data ? (
        <EmptyState
          title="Catering manager not found"
          description="This manager account could not be found. It may not exist or may no longer have the Catering Manager role."
          action={
            <Link href="/dashboard/admin/managers" className="btn-secondary w-fit">
              Back to managers
            </Link>
          }
        />
      ) : (
        <ManagerDetails manager={manager.data} />
      )}
    </div>
  );
}

function ManagerDetails({ manager }: { readonly manager: AdminManagerDetailDto }) {
  const profile = manager.profile;
  const business = manager.businessProfile;

  return (
    <>
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <section
          className="surface-card min-w-0 p-5 sm:p-6"
          aria-labelledby="admin-manager-profile-title"
        >
          <h2
            id="admin-manager-profile-title"
            className="text-base font-semibold text-[#442E13]"
          >
            Manager profile
          </h2>
          <dl className="mt-5 space-y-5">
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Name
              </dt>
              <dd className="mt-1.5 break-words text-sm font-semibold text-[#442E13]">
                {optionalText(manager.name)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Email
              </dt>
              <dd className="mt-1.5 break-words text-sm text-[#442E13]">
                {optionalText(manager.email)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Contact number
              </dt>
              <dd className="mt-1.5 break-words text-sm text-[#442E13]">
                {optionalText(profile?.contactNumber)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Manager activation status
              </dt>
              <dd className="mt-2">
                <StatusBadge label={activationLabel(manager)} />
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                User ID
              </dt>
              <dd className="mt-1.5 break-all font-mono text-xs text-[#675A4A]">
                {manager.id}
              </dd>
            </div>
          </dl>
          <p className="field-hint">
            Activation status is shown as recorded by the Admin API. Its access-policy effects are
            not inferred here.
          </p>
        </section>

        <section
          className="surface-card min-w-0 p-5 sm:p-6"
          aria-labelledby="admin-manager-business-title"
        >
          <h2
            id="admin-manager-business-title"
            className="text-base font-semibold text-[#442E13]"
          >
            Business information
          </h2>
          <dl className="mt-5 space-y-5">
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Business name
              </dt>
              <dd className="mt-1.5 break-words text-sm font-semibold text-[#442E13]">
                {optionalText(business?.businessName)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Business address
              </dt>
              <dd className="mt-1.5 whitespace-pre-line break-words text-sm leading-6 text-[#442E13]">
                {optionalText(business?.address)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Business contact number
              </dt>
              <dd className="mt-1.5 break-words text-sm text-[#442E13]">
                {optionalText(business?.contactNumber)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
                Business description
              </dt>
              <dd className="mt-1.5 whitespace-pre-line break-words text-sm leading-6 text-[#442E13]">
                {optionalText(business?.description)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="status-note">
        The manager detail API returns up to 100 packages and 100 bookings. The lists below show the
        records included in this response only and may not include all historical records.
      </div>

      <section className="space-y-4" aria-labelledby="admin-manager-packages-title">
        <div>
          <h2
            id="admin-manager-packages-title"
            className="text-base font-semibold text-[#442E13]"
          >
            Packages returned ({manager.packages.length})
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#675A4A]">
            Package records included in this manager detail response.
          </p>
        </div>
        <DataTable
          caption="Packages returned for this catering manager"
          getRowKey={(pkg) => pkg.id}
          rows={manager.packages}
          empty="No package records were returned for this manager."
          columns={[
            {
              key: "package",
              header: "Package",
              render: (pkg) => (
                <div>
                  <p className="font-semibold">{pkg.name}</p>
                  <p className="mt-1 text-xs leading-5 text-[#675A4A]">
                    {pkg.shortDescription}
                  </p>
                </div>
              ),
            },
            {
              key: "price",
              header: "Price per person",
              render: (pkg) => formatBdt(Number(pkg.pricePerPerson) || 0),
            },
            {
              key: "minimum",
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
              header: "Last updated",
              render: (pkg) => pkg.updatedAt.slice(0, 10),
            },
          ]}
        />
      </section>

      <section className="space-y-4" aria-labelledby="admin-manager-bookings-title">
        <div>
          <h2
            id="admin-manager-bookings-title"
            className="text-base font-semibold text-[#442E13]"
          >
            Bookings returned ({manager.bookings.length})
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#675A4A]">
            Booking records included in this manager detail response.
          </p>
        </div>
        <DataTable
          caption="Bookings returned for this catering manager"
          getRowKey={(booking) => booking.id}
          rows={manager.bookings}
          empty="No booking records were returned for this manager."
          columns={[
            {
              key: "booking",
              header: "Booking",
              render: (booking) => (
                <div>
                  <p className="font-semibold">
                    {booking.packageSnapshot.packageName}
                  </p>
                  <p className="mt-1 text-xs text-[#675A4A]">
                    {booking.bookingReference}
                  </p>
                </div>
              ),
            },
            {
              key: "customer",
              header: "Customer",
              render: (booking) =>
                booking.customerSnapshot?.name ?? "Customer name not available",
            },
            {
              key: "event",
              header: "Event",
              render: (booking) => (
                <div>
                  <p className="font-medium">{booking.event.eventType}</p>
                  <p className="mt-1 text-xs text-[#675A4A]">
                    {booking.event.eventDate.slice(0, 10)}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#675A4A]">
                    {booking.event.location}
                  </p>
                </div>
              ),
            },
            {
              key: "guests",
              header: "Guests",
              render: (booking) => booking.pricingSnapshot.guestCount,
            },
            {
              key: "total",
              header: "Snapshot total",
              render: (booking) =>
                formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
            },
            {
              key: "bookingStatus",
              header: "Booking status",
              render: (booking) => <StatusBadge label={booking.bookingStatus} />,
            },
            {
              key: "eventProgress",
              header: "Event progress",
              render: (booking) => <StatusBadge label={booking.eventProgress} />,
            },
            {
              key: "payment",
              header: "Payment outcome",
              render: (booking) => (
                <StatusBadge label={booking.bookingPaymentOutcome} />
              ),
            },
          ]}
        />
      </section>
    </>
  );
}
