"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getAdminCustomerById } from "@/lib/admin-client";
import type { AdminCustomerDetailDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

type AdminCustomerDetailPageProps = {
  readonly params: Promise<{ id: string }>;
};

export default function AdminCustomerDetailClientPage({
  params,
}: AdminCustomerDetailPageProps) {
  const { role } = useAuth();
  const isAdmin = role === "Admin";

  const customer = useApiResource<AdminCustomerDetailDto>(
    async () => {
      const { id } = await params;
      return getAdminCustomerById(id);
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
        eyebrow="Customer account"
        title="Customer details."
        description="Review the available account information and booking summary for this customer from the live Admin API."
        actions={
          <Link href="/dashboard/admin/customers" className="btn-secondary w-fit">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to customers
          </Link>
        }
      />

      {customer.loading ? (
        <DashboardLoading label="Loading customer details..." />
      ) : customer.error ? (
        <DashboardError message={customer.error} onRetry={() => void customer.reload()} />
      ) : !customer.data ? (
        <EmptyState
          title="Customer not found"
          description="This customer account could not be found. It may not exist or may no longer have the Customer role."
          action={
            <Link href="/dashboard/admin/customers" className="btn-secondary w-fit">
              Back to customers
            </Link>
          }
        />
      ) : (
        <CustomerDetails customer={customer.data} />
      )}
    </div>
  );
}

function CustomerDetails({ customer }: { readonly customer: AdminCustomerDetailDto }) {
  const contactNumber = customer.profile?.contactNumber?.trim();
  const address = customer.profile?.address?.trim();

  return (
    <>
      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-customer-information-title">
        <h2
          id="admin-customer-information-title"
          className="text-base font-semibold text-[#442E13]"
        >
          Customer information
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              Name
            </dt>
            <dd className="mt-1.5 break-words text-sm font-semibold text-[#442E13]">
              {customer.name ?? "Not provided"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              Email
            </dt>
            <dd className="mt-1.5 break-words text-sm text-[#442E13]">
              {customer.email ?? "Not provided"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              Phone / contact number
            </dt>
            <dd className="mt-1.5 break-words text-sm text-[#442E13]">
              {contactNumber || "Not provided"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              Address
            </dt>
            <dd className="mt-1.5 whitespace-pre-line break-words text-sm leading-6 text-[#442E13]">
              {address || "Not provided"}
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              User ID
            </dt>
            <dd className="mt-1.5 break-all font-mono text-xs text-[#675A4A]">
              {customer.id}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="admin-customer-booking-summary-title">
        <h2
          id="admin-customer-booking-summary-title"
          className="mb-4 text-base font-semibold text-[#442E13]"
        >
          Booking summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total bookings"
            value={customer.bookingSummary.total}
            hint="All booking records for this customer"
          />
          <SummaryCard
            label="Pending bookings"
            value={customer.bookingSummary.pending}
            hint="Awaiting a manager decision"
          />
          <SummaryCard
            label="Confirmed bookings"
            value={customer.bookingSummary.confirmed}
            hint="Accepted by the catering manager"
          />
          <SummaryCard
            label="Completed events"
            value={customer.bookingSummary.completedEvents}
            hint="Event progress marked Completed"
          />
        </div>
      </section>
    </>
  );
}
