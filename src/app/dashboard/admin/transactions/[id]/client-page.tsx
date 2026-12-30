"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getAdminPaymentAttemptById } from "@/lib/admin-client";
import type { AdminPaymentAttemptDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

type AdminTransactionDetailPageProps = {
  readonly params: Promise<{ id: string }>;
};

function formatTimestamp(value: string | undefined): string {
  if (!value) return "Not recorded";
  return value.slice(0, 16).replace("T", " ");
}

function optionalText(value: string | undefined): string {
  return value?.trim() || "Not available";
}

function booleanLabel(value: boolean | undefined): string {
  if (value === true) return "Yes";
  if (value === false) return "No";
  return "Not recorded";
}

export default function AdminTransactionDetailClientPage({
  params,
}: AdminTransactionDetailPageProps) {
  const { role } = useAuth();
  const isAdmin = role === "Admin";

  const attempt = useApiResource<AdminPaymentAttemptDto>(
    async () => {
      const { id } = await params;
      return getAdminPaymentAttemptById(id);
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
        eyebrow="Transaction monitoring"
        title="Payment attempt details."
        description="Read-only transaction fields, Admin-authorized customer identity, and verification metadata returned by the backend for this payment attempt."
        actions={
          <Link href="/dashboard/admin/transactions" className="btn-secondary w-fit">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to transactions
          </Link>
        }
      />

      {attempt.loading ? (
        <DashboardLoading label="Loading transaction details..." />
      ) : attempt.error ? (
        <DashboardError message={attempt.error} onRetry={() => void attempt.reload()} />
      ) : !attempt.data ? (
        <EmptyState
          title="Payment attempt not found"
          description="This payment attempt could not be found. It may not exist or may not be available to the Admin account."
          action={
            <Link href="/dashboard/admin/transactions" className="btn-secondary w-fit">
              Back to transactions
            </Link>
          }
        />
      ) : (
        <TransactionDetails attempt={attempt.data} />
      )}
    </div>
  );
}

function TransactionDetails({
  attempt,
}: {
  readonly attempt: AdminPaymentAttemptDto;
}) {
  const verification = attempt.verification;

  return (
    <>
      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="admin-transaction-overview-title"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2
              id="admin-transaction-overview-title"
              className="text-base font-semibold text-[#442E13]"
            >
              Transaction overview
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#675A4A]">
              Status and amounts are displayed as recorded by the backend.
            </p>
          </div>
          <StatusBadge label={attempt.attemptStatus} />
        </div>

        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Attempt ID" value={attempt.id} mono />
          <DetailItem
            label="Internal transaction ID"
            value={attempt.internalTransactionId}
            mono
          />
          <DetailItem label="Amount" value={formatBdt(Number(attempt.amount) || 0)} />
          <DetailItem label="Currency" value={attempt.currency} />
          <DetailItem label="Payment provider" value={attempt.provider} />
          <DetailItem
            label="Payment method"
            value={optionalText(attempt.paymentMethod)}
          />
          <DetailItem label="Initiated at" value={formatTimestamp(attempt.initiatedAt)} />
          <DetailItem label="Verified at" value={formatTimestamp(attempt.verifiedAt)} />
          <DetailItem label="Failed at" value={formatTimestamp(attempt.failedAt)} />
        </dl>
      </section>

      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="admin-transaction-relations-title"
      >
        <h2
          id="admin-transaction-relations-title"
          className="text-base font-semibold text-[#442E13]"
        >
          Related records and provider references
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Customer name"
            value={attempt.customer?.name ?? "Customer profile not found"}
          />
          <DetailItem
            label="Customer email"
            value={attempt.customer?.email ?? "Not available"}
          />
          <DetailItem label="Booking ID" value={attempt.bookingId} mono />
          <DetailItem label="Customer ID" value={attempt.customerId} mono />
          <DetailItem label="Manager ID" value={attempt.managerId} mono />
          <DetailItem
            label="Provider session ID"
            value={optionalText(attempt.providerSessionId)}
            mono
          />
          <DetailItem
            label="Provider transaction ID"
            value={optionalText(attempt.providerTransactionId)}
            mono
          />
        </dl>
      </section>

      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="admin-transaction-verification-title"
      >
        <h2
          id="admin-transaction-verification-title"
          className="text-base font-semibold text-[#442E13]"
        >
          Verification metadata
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#675A4A]">
          Values below are shown only when supplied by the backend. They do not replace the attempt
          status shown above.
        </p>
        {verification ? (
          <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem
              label="Verified by backend"
              value={booleanLabel(verification.verifiedByBackend)}
            />
            <DetailItem
              label="Verified amount"
              value={
                verification.verifiedAmount !== undefined
                  ? `${formatBdt(Number(verification.verifiedAmount) || 0)} ${attempt.currency}`
                  : "Not recorded"
              }
            />
            <DetailItem
              label="Booking reference checked"
              value={booleanLabel(verification.bookingReferenceChecked)}
            />
            <DetailItem
              label="Internal ID matched"
              value={booleanLabel(verification.internalIdMatched)}
            />
          </dl>
        ) : (
          <p className="field-hint">No verification metadata was recorded for this attempt.</p>
        )}

        <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-[#DBD4C2] pt-5 sm:grid-cols-2">
          <DetailItem label="Created at" value={formatTimestamp(attempt.createdAt)} />
          <DetailItem label="Updated at" value={formatTimestamp(attempt.updatedAt)} />
        </dl>
      </section>
    </>
  );
}

function DetailItem({
  label,
  value,
  mono = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
        {label}
      </dt>
      <dd
        className={`mt-1.5 break-words text-sm text-[#442E13] ${
          mono ? "break-all font-mono text-xs text-[#675A4A]" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
