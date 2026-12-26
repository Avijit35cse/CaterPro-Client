"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getCustomerPaymentAttempts } from "@/lib/customer-client";
import type { PaymentAttemptDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const ATTEMPT_STATUSES = ["", "Pending", "Paid", "Failed", "Refunded"] as const;
const PAGE_SIZE = 10;

export default function CustomerPaymentHistoryPage() {
  const { role } = useAuth();
  const isCustomer = role === "Customer";
  const [attemptStatus, setAttemptStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, meta, loading, error, reload } = useApiResource<PaymentAttemptDto[]>(
    () =>
      getCustomerPaymentAttempts({
        ...(attemptStatus ? { attemptStatus } : {}),
        page,
        limit: PAGE_SIZE,
      }),
    [attemptStatus, page],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;

  const pagination = meta?.pagination;
  const total = pagination?.total ?? data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Payment history"
        title="Your payment attempts and outcomes."
        description="Each payment attempt has its own status. Failed attempts stay in history, and a booking's overall payment outcome is shown separately on the booking."
        actions={
          <Link href="/dashboard/customer/bookings" className="btn-primary w-fit">
            View my bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-payments-title" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="customer-payments-title" className="font-serif text-2xl text-ink">
            Payment attempts{!loading && data ? ` (${total})` : ""}
          </h2>
          <div>
            <label htmlFor="filter-attempt-status" className="field-label">
              Attempt status
            </label>
            <select
              id="filter-attempt-status"
              className="field-input min-w-[10rem]"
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

        {loading ? (
          <DashboardLoading label="Loading your payment history..." />
        ) : error ? (
          <DashboardError message={error} onRetry={() => void reload()} />
        ) : (
          <>
            <DataTable
              caption="Payment attempts"
              getRowKey={(attempt) => attempt.id}
              rows={data ?? []}
              empty="No payment attempts match these filters."
              columns={[
                {
                  key: "transaction",
                  header: "Internal transaction ID",
                  render: (attempt) => (
                    <span className="font-mono text-xs">{attempt.internalTransactionId}</span>
                  ),
                },
                {
                  key: "booking",
                  header: "Booking",
                  render: (attempt) => (
                    <Link
                      href={`/dashboard/customer/bookings/${attempt.bookingId}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      Open booking
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  ),
                },
                {
                  key: "provider",
                  header: "Provider transaction ID",
                  render: (attempt) =>
                    attempt.providerTransactionId ? (
                      <span className="font-mono text-xs">{attempt.providerTransactionId}</span>
                    ) : (
                      <span className="text-xs text-ink-muted">Not available</span>
                    ),
                },
                {
                  key: "amount",
                  header: "Amount",
                  render: (attempt) =>
                    `${formatBdt(Number(attempt.amount) || 0)} ${attempt.currency}`,
                },
                {
                  key: "status",
                  header: "Attempt status",
                  render: (attempt) => <StatusBadge label={attempt.attemptStatus} />,
                },
                {
                  key: "initiated",
                  header: "Initiated",
                  render: (attempt) => attempt.initiatedAt.slice(0, 16).replace("T", " "),
                },
                {
                  key: "completed",
                  header: "Verified / failed",
                  render: (attempt) =>
                    attempt.verifiedAt
                      ? `Verified ${attempt.verifiedAt.slice(0, 16).replace("T", " ")}`
                      : attempt.failedAt
                        ? `Failed ${attempt.failedAt.slice(0, 16).replace("T", " ")}`
                        : "Pending",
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
      </section>
    </div>
  );
}
