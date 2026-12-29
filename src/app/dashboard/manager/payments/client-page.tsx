"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { BookingDto, ManagerDashboardDto, PaymentAttemptDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import {
  getManagerBookings,
  getManagerDashboard,
  getManagerPaymentAttempts,
} from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 10;
const AWAITING_PAGE_SIZE = 5;
const ATTEMPT_STATUSES = ["", "Pending", "Paid", "Failed", "Refunded"] as const;

function formatTimestamp(value: string): string {
  return value.slice(0, 16).replace("T", " ");
}

function outcomeDateLabel(attempt: PaymentAttemptDto): string {
  if (attempt.verifiedAt) {
    return `Verification: ${formatTimestamp(attempt.verifiedAt)}`;
  }
  if (attempt.failedAt) {
    return `Failure: ${formatTimestamp(attempt.failedAt)}`;
  }
  return "Not recorded";
}

export default function ManagerPaymentsClientPage() {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const [attemptStatus, setAttemptStatus] = useState("");
  const [page, setPage] = useState(1);
  const [awaitingPage, setAwaitingPage] = useState(1);

  const summary = useApiResource<ManagerDashboardDto>(
    getManagerDashboard,
    [],
    isManager,
  );
  const attempts = useApiResource<PaymentAttemptDto[]>(
    () =>
      getManagerPaymentAttempts({
        ...(attemptStatus ? { attemptStatus } : {}),
        page,
        limit: PAGE_SIZE,
      }),
    [attemptStatus, page],
    isManager,
  );
  const awaitingPayment = useApiResource<BookingDto[]>(
    () =>
      getManagerBookings({
        bookingStatus: "Confirmed",
        eventProgress: "Completed",
        paymentOutcome: "Awaiting Payment",
        page: awaitingPage,
        limit: AWAITING_PAGE_SIZE,
      }),
    [awaitingPage],
    isManager,
  );
  const bookingContext = useApiResource<BookingDto[]>(
    () => getManagerBookings({ page: 1, limit: 100 }),
    [],
    isManager,
  );

  if (!isManager) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const pagination = attempts.meta?.pagination;
  const total = pagination?.total ?? attempts.data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);
  const paymentSummary = summary.data?.paymentSummary;
  const awaitingPagination = awaitingPayment.meta?.pagination;
  const awaitingTotal = awaitingPagination?.total ?? awaitingPayment.data?.length ?? 0;
  const awaitingTotalPages = Math.max(1, awaitingPagination?.totalPages ?? 1);
  const bookingById = new Map<string, BookingDto>();
  for (const booking of bookingContext.data ?? []) {
    bookingById.set(booking.id, booking);
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Payment and revenue"
        title="Payment attempts and verified revenue."
        description="Read-only payment records for bookings assigned to your packages. Attempt status comes from the backend, and Revenue Received includes only backend-verified successful payments."
        actions={
          <Link href="/dashboard/manager/events" className="btn-secondary w-fit">
            View confirmed events
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="manager-payment-summary-title">
        <h2 id="manager-payment-summary-title" className="mb-4 text-base font-bold text-ink">
          Revenue overview
        </h2>
        {summary.loading ? (
          <DashboardLoading label="Loading revenue overview..." />
        ) : summary.error ? (
          <DashboardError message={summary.error} onRetry={() => void summary.reload()} />
        ) : summary.data && paymentSummary ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              label="Revenue Received"
              value={formatBdt(Number(paymentSummary.revenueReceived) || 0)}
              hint="Backend-verified successful payments only"
            />
            <SummaryCard
              label="Successful transactions"
              value={paymentSummary.successfulTransactions}
              hint="Verified successful payment attempts"
            />
            <SummaryCard
              label="Failed attempts"
              value={paymentSummary.failedAttempts}
              hint="Excluded from Revenue Received"
            />
            <SummaryCard
              label="Awaiting payment"
              value={summary.data.completedBookingsAwaitingPayment}
              hint="Completed events without a verified successful payment"
            />
          </div>
        ) : (
          <DashboardError
            message="No payment summary was returned."
            onRetry={() => void summary.reload()}
          />
        )}
      </section>

      <section className="space-y-4" aria-labelledby="manager-awaiting-payments-title">
        <div>
          <h2 id="manager-awaiting-payments-title" className="font-serif text-2xl text-ink">
            Completed events awaiting customer payment
            {!awaitingPayment.loading && awaitingPayment.data ? ` (${awaitingTotal})` : ""}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Confirmed bookings with Event Progress = Completed and no verified successful payment.
            Failed attempts do not remove a booking from this list.
          </p>
        </div>

        {awaitingPayment.loading ? (
          <DashboardLoading label="Loading completed bookings awaiting payment..." />
        ) : awaitingPayment.error ? (
          <DashboardError
            message={awaitingPayment.error}
            onRetry={() => void awaitingPayment.reload()}
          />
        ) : (
          <>
            <DataTable
              caption="Completed bookings awaiting payment"
              getRowKey={(booking) => booking.id}
              rows={awaitingPayment.data ?? []}
              empty="No completed events are awaiting customer payment."
              columns={[
                {
                  key: "booking",
                  header: "Booking / package",
                  render: (booking) => (
                    <div>
                      <p className="font-semibold">{booking.packageSnapshot.packageName}</p>
                      <p className="font-mono text-xs text-ink-muted">{booking.bookingReference}</p>
                    </div>
                  ),
                },
                {
                  key: "customer",
                  header: "Customer",
                  render: (booking) => booking.customerSnapshot?.name ?? "Customer name unavailable",
                },
                {
                  key: "event",
                  header: "Event date",
                  render: (booking) => booking.event.eventDate.slice(0, 10),
                },
                {
                  key: "total",
                  header: "Snapshot total",
                  render: (booking) =>
                    formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0),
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
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      Open booking
                      <ArrowRightIcon className="h-4 w-4 shrink-0" />
                    </Link>
                  ),
                },
              ]}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-muted">
                {awaitingTotal === 0
                  ? "No awaiting-payment bookings to display."
                  : `Showing ${(awaitingPage - 1) * AWAITING_PAGE_SIZE + 1}-${Math.min(
                      awaitingPage * AWAITING_PAGE_SIZE,
                      awaitingTotal,
                    )} of ${awaitingTotal} awaiting-payment booking(s).`}
              </p>
              {awaitingTotalPages > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={awaitingPage <= 1}
                    onClick={() => setAwaitingPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-ink-muted">
                    Page {awaitingPage} of {awaitingTotalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={awaitingPage >= awaitingTotalPages}
                    onClick={() =>
                      setAwaitingPage((current) => Math.min(awaitingTotalPages, current + 1))
                    }
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <section className="surface-card p-5 sm:p-6" aria-labelledby="manager-payment-filter-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="manager-payment-filter-title" className="text-base font-bold text-ink">
              Filter payment attempts
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Filter the read-only transaction history by its recorded attempt status.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <label htmlFor="manager-attempt-status" className="field-label">
              Attempt status
            </label>
            <select
              id="manager-attempt-status"
              className="field-input"
              value={attemptStatus}
              onChange={(event) => {
                setAttemptStatus(event.target.value);
                setPage(1);
              }}
            >
              {ATTEMPT_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value || "All attempt statuses"}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
          {attempts.loading
            ? "Loading payment attempts..."
            : total === 0
              ? "No payment attempts match this filter."
              : `Showing ${rangeStart}-${rangeEnd} of ${total} payment attempt(s).`}
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="manager-payments-title">
        <h2 id="manager-payments-title" className="font-serif text-2xl text-ink">
          Payment attempts{!attempts.loading && attempts.data ? ` (${total})` : ""}
        </h2>

        {bookingContext.error && (
          <p className="field-hint" role="alert">
            Customer names and booking outcomes could not be loaded; customer IDs are shown
            instead. {bookingContext.error}
          </p>
        )}

        {attempts.loading ? (
          <DashboardLoading label="Loading payment attempts..." />
        ) : attempts.error ? (
          <DashboardError message={attempts.error} onRetry={() => void attempts.reload()} />
        ) : (
          <>
            <DataTable
              caption="Read-only payment attempts for your bookings"
              getRowKey={(attempt) => attempt.id}
              rows={attempts.data ?? []}
              empty="No payment attempts match this filter."
              columns={[
                {
                  key: "transaction",
                  header: "Transaction",
                  render: (attempt) => (
                    <div>
                      <p className="font-mono text-xs">{attempt.internalTransactionId}</p>
                      <p className="mt-1 font-mono text-xs text-ink-muted">
                        {attempt.providerTransactionId ?? "Provider transaction ID not available"}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "customer",
                  header: "Customer / booking",
                  render: (attempt) => {
                    const booking = bookingById.get(attempt.bookingId);
                    const customerName = booking?.customerSnapshot?.name?.trim() || null;
                    return (
                      <div>
                        <p className="font-semibold">
                          {customerName ?? "Customer name unavailable"}
                        </p>
                        {!customerName && (
                          <p className="mt-1 font-mono text-xs text-ink-muted">
                            Customer ID: {attempt.customerId}
                          </p>
                        )}
                        <Link
                          href={`/dashboard/manager/bookings/${attempt.bookingId}`}
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                        >
                          {booking?.bookingReference ?? "Open booking"}
                          <ArrowRightIcon className="h-4 w-4 shrink-0" />
                        </Link>
                        <p className="mt-1 text-xs text-ink-muted">
                          Booking payment outcome:{" "}
                          {booking?.bookingPaymentOutcome ?? "See booking details"}
                        </p>
                      </div>
                    );
                  },
                },
                {
                  key: "amount",
                  header: "Amount",
                  render: (attempt) =>
                    `${formatBdt(Number(attempt.amount) || 0)} ${attempt.currency}`,
                },
                {
                  key: "method",
                  header: "Method and provider",
                  render: (attempt) => (
                    <div>
                      <p>{attempt.paymentMethod ?? "Not available"}</p>
                      <p className="text-xs text-ink-muted">{attempt.provider}</p>
                    </div>
                  ),
                },
                {
                  key: "status",
                  header: "Attempt status",
                  render: (attempt) => <StatusBadge label={attempt.attemptStatus} />,
                },
                {
                  key: "initiated",
                  header: "Initiated",
                  render: (attempt) => formatTimestamp(attempt.initiatedAt),
                },
                {
                  key: "outcome",
                  header: "Recorded outcome",
                  render: (attempt) => outcomeDateLabel(attempt),
                },
                {
                  key: "details",
                  header: "Details",
                  render: (attempt) => (
                    <Link
                      href={`/dashboard/manager/payments/${encodeURIComponent(attempt.id)}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      aria-label={`View details for transaction ${attempt.internalTransactionId}`}
                    >
                      View details
                      <ArrowRightIcon className="h-4 w-4 shrink-0" />
                    </Link>
                  ),
                },
              ]}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-muted">
                {total === 0
                  ? "No payment attempts to display."
                  : `Showing ${rangeStart}-${rangeEnd} of ${total} payment attempts.`}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-ink-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <p className="field-hint">
          Payment records are read-only. Managers cannot mark a payment as paid or change an
          attempt status; open a transaction or booking to view its full details.
        </p>
      </section>
    </div>
  );
}
