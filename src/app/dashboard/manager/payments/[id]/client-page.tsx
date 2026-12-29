"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getBookingById } from "@/lib/customer-client";
import type { BookingDto, PaymentAttemptDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { getManagerPaymentAttemptById } from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

type ManagerTransactionDetailPageProps = {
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

export default function ManagerTransactionDetailClientPage({
  params,
}: ManagerTransactionDetailPageProps) {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";

  const attempt = useApiResource<PaymentAttemptDto>(
    async () => {
      const { id } = await params;
      return getManagerPaymentAttemptById(id);
    },
    [],
    isManager,
  );
  const booking = useApiResource<BookingDto>(
    async () => getBookingById(attempt.data?.bookingId ?? ""),
    [attempt.data?.bookingId],
    isManager && Boolean(attempt.data?.bookingId),
  );

  if (!isManager) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Payment details"
        title="Payment attempt details."
        description="Read-only transaction fields and verification metadata for a payment attempt on your booking."
        actions={
          <Link href="/dashboard/manager/payments" className="btn-secondary w-fit">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to payments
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
          description="This payment attempt could not be found. It may not exist or may not belong to one of your bookings."
          action={
            <Link href="/dashboard/manager/payments" className="btn-secondary w-fit">
              Back to payments
            </Link>
          }
        />
      ) : (
        <TransactionDetails
          attempt={attempt.data}
          booking={booking.data}
          bookingLoading={booking.loading}
          bookingError={booking.error}
        />
      )}
    </div>
  );
}

function TransactionDetails({
  attempt,
  booking,
  bookingLoading,
  bookingError,
}: {
  readonly attempt: PaymentAttemptDto;
  readonly booking: BookingDto | null;
  readonly bookingLoading: boolean;
  readonly bookingError: string | null;
}) {
  const verification = attempt.verification;

  return (
    <>
      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="manager-transaction-overview-title"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2
              id="manager-transaction-overview-title"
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
          <DetailItem label="Payment method" value={optionalText(attempt.paymentMethod)} />
          <DetailItem label="Initiated at" value={formatTimestamp(attempt.initiatedAt)} />
          <DetailItem label="Verified at" value={formatTimestamp(attempt.verifiedAt)} />
          <DetailItem label="Failed at" value={formatTimestamp(attempt.failedAt)} />
        </dl>
      </section>

      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="manager-transaction-booking-title"
      >
        <h2
          id="manager-transaction-booking-title"
          className="text-base font-semibold text-[#442E13]"
        >
          Customer and booking context
        </h2>
        <p className="mt-1 text-xs leading-5 text-[#675A4A]">
          Attempt status is separate from the booking&apos;s overall payment outcome.
        </p>

        {bookingLoading ? (
          <p className="field-hint mt-4" role="status">
            Loading customer and booking details...
          </p>
        ) : bookingError ? (
          <p className="field-hint mt-4" role="alert">
            Customer and booking details could not be loaded; opening the booking will show its
            current details. {bookingError}
          </p>
        ) : null}

        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Customer"
            value={booking?.customerSnapshot?.name?.trim() || "Customer name unavailable"}
          />
          <DetailItem
            label="Booking reference"
            value={booking?.bookingReference ?? "See linked booking"}
            mono
          />
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
              Booking payment outcome
            </dt>
            <dd className="mt-1.5">
              {booking ? <StatusBadge label={booking.bookingPaymentOutcome} /> : "See booking"}
            </dd>
          </div>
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
          <DetailItem
            label="Provider validation ID"
            value={optionalText(attempt.providerValidationId)}
            mono
          />
        </dl>

        <div className="mt-6">
          <Link
            href={`/dashboard/manager/bookings/${encodeURIComponent(attempt.bookingId)}`}
            className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
          >
            Open linked booking
            <ArrowRightIcon className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </section>

      <section
        className="surface-card p-5 sm:p-6"
        aria-labelledby="manager-transaction-verification-title"
      >
        <h2
          id="manager-transaction-verification-title"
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
          <p className="field-hint mt-4">No verification metadata was recorded for this attempt.</p>
        )}

        <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-[#DBD4C2] pt-5 sm:grid-cols-2">
          <DetailItem label="Created at" value={formatTimestamp(attempt.createdAt)} />
          <DetailItem label="Updated at" value={formatTimestamp(attempt.updatedAt)} />
        </dl>

        <p className="field-hint mt-5">
          Payment records are read-only. Managers cannot mark a payment as paid or change an
          attempt status.
        </p>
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
