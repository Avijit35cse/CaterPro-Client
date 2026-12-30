"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  getAdminManagers,
  getAdminPaymentAttempts,
} from "@/lib/admin-client";
import type { AdminPaymentAttemptFilters } from "@/lib/admin-client";
import type { AdminPaymentAttemptDto, UserSummaryDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 10;
const ATTEMPT_STATUSES = ["", "Pending", "Paid", "Failed", "Refunded"] as const;

function managerOptionLabel(manager: UserSummaryDto): string {
  return (
    manager.businessProfile?.businessName ??
    manager.name ??
    manager.email ??
    manager.id
  );
}

function formatTimestamp(value: string): string {
  return value.slice(0, 16).replace("T", " ");
}

function outcomeDateLabel(attempt: AdminPaymentAttemptDto): string {
  if (attempt.verifiedAt) {
    return `Verification: ${formatTimestamp(attempt.verifiedAt)}`;
  }
  if (attempt.failedAt) {
    return `Failure: ${formatTimestamp(attempt.failedAt)}`;
  }
  return "Not recorded";
}

export default function AdminTransactionsClientPage() {
  const { role } = useAuth();
  const isAdmin = role === "Admin";
  const [attemptStatus, setAttemptStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [page, setPage] = useState(1);

  const attempts = useApiResource<AdminPaymentAttemptDto[]>(
    () =>
      getAdminPaymentAttempts({
        ...(attemptStatus ? { attemptStatus } : {}),
        ...(managerId ? { managerId } : {}),
        page,
        limit: PAGE_SIZE,
      } satisfies AdminPaymentAttemptFilters),
    [attemptStatus, managerId, page],
    isAdmin,
  );
  const managers = useApiResource<UserSummaryDto[]>(
    () => getAdminManagers({ limit: 100 }),
    [],
    isAdmin,
  );

  if (!isAdmin) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const managerNames = new Map<string, string>();
  for (const manager of managers.data ?? []) {
    managerNames.set(manager.id, managerOptionLabel(manager));
  }

  const pagination = attempts.meta?.pagination;
  const total = pagination?.total ?? attempts.data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Boolean(attemptStatus || managerId);

  function clearFilters() {
    setAttemptStatus("");
    setManagerId("");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Transaction monitoring"
        title="Payment attempts across the platform."
        description="Read-only payment-attempt records with Admin-authorized customer name and email when available. Attempt status, amounts, and identifiers are displayed as returned by the backend; no refund, dispute, or manual settlement action is available."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-transactions-filter-title">
        <h2 id="admin-transactions-filter-title" className="text-base font-bold text-ink">
          Filter transactions
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="admin-transactions-status" className="field-label">
              Attempt status
            </label>
            <select
              id="admin-transactions-status"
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

          <div>
            <label htmlFor="admin-transactions-manager" className="field-label">
              Catering manager
            </label>
            <select
              id="admin-transactions-manager"
              className="field-input"
              value={managerId}
              disabled={managers.loading}
              aria-busy={managers.loading}
              onChange={(event) => {
                setManagerId(event.target.value);
                setPage(1);
              }}
            >
              <option value="">
                {managers.loading ? "Loading managers..." : "All managers"}
              </option>
              {(managers.data ?? []).map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {managerOptionLabel(manager)}
                </option>
              ))}
            </select>
            {managers.error && (
              <div className="field-error" role="alert">
                <p>{managers.error}</p>
                <button
                  type="button"
                  className="mt-1 font-semibold underline"
                  onClick={() => void managers.reload()}
                >
                  Retry manager list
                </button>
              </div>
            )}
          </div>

          <div className="flex items-end">
            {hasFilters && (
              <button type="button" className="btn-secondary w-fit" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
          {attempts.loading
            ? "Loading transactions..."
            : total === 0
              ? "No payment attempts match the current filters."
              : `Showing ${rangeStart}-${rangeEnd} of ${total} payment attempt(s).`}
        </p>
      </section>

      <section aria-labelledby="admin-transactions-title" className="space-y-4">
        <h2 id="admin-transactions-title" className="font-serif text-2xl text-ink">
          Payment attempts{!attempts.loading && attempts.data ? ` (${total})` : ""}
        </h2>

        {attempts.loading ? (
          <DashboardLoading label="Loading payment attempts..." />
        ) : attempts.error ? (
          <DashboardError message={attempts.error} onRetry={() => void attempts.reload()} />
        ) : (
          <>
            <DataTable
              caption="Read-only platform payment attempts"
              getRowKey={(attempt) => attempt.id}
              rows={attempts.data ?? []}
              empty="No payment attempts match the current filters."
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
                  key: "booking",
                  header: "Booking / customer",
                  render: (attempt) => (
                    <div className="space-y-1">
                      {attempt.customer ? (
                        <>
                          <p className="text-sm font-semibold text-ink">
                            {attempt.customer.name}
                          </p>
                          <p className="break-all text-xs text-ink-muted">
                            {attempt.customer.email}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-ink-muted">
                          Customer profile not found
                        </p>
                      )}
                      <p className="break-all font-mono text-[0.68rem] text-ink-muted">
                        Booking {attempt.bookingId}
                      </p>
                      <p className="break-all font-mono text-[0.68rem] text-ink-muted">
                        Customer ID {attempt.customerId}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "manager",
                  header: "Catering manager",
                  render: (attempt) =>
                    managerNames.get(attempt.managerId) ?? attempt.managerId,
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
                      href={`/dashboard/admin/transactions/${encodeURIComponent(attempt.id)}`}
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
          Payment status is the backend-provided attempt status. Admins cannot manually mark a
          payment as paid, initiate a payment, or start a refund from this view.
        </p>
      </section>
    </div>
  );
}
