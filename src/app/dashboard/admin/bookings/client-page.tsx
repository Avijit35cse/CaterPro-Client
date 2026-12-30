"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import {
  getAdminBookings,
  getAdminBookingIssues,
  getAdminManagers,
  getAdminPaymentAttempts,
} from "@/lib/admin-client";
import type { AdminBookingFilters, AdminPaymentAttemptFilters } from "@/lib/admin-client";
import type {
  BookingDto,
  BookingIssueDto,
  PaymentAttemptDto,
  UserSummaryDto,
} from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 20;
const ISSUE_PAGE_SIZE = 20;
const BOOKING_STATUSES = ["Pending", "Confirmed", "Rejected", "Cancelled"];
const EVENT_PROGRESS = ["Not Applicable", "Not Started", "Preparation", "In Progress", "Completed"];
const PAYMENT_OUTCOMES = ["Awaiting Payment", "Paid"];
const ATTEMPT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

function managerOptionLabel(manager: UserSummaryDto): string {
  return (
    manager.businessProfile?.businessName ??
    manager.name ??
    manager.email ??
    manager.id
  );
}

function eventDateStart(value: string): string | undefined {
  return value ? `${value}T00:00:00.000Z` : undefined;
}

function eventDateEnd(value: string): string | undefined {
  return value ? `${value}T23:59:59.999Z` : undefined;
}

export default function AdminBookingsClientPage() {
  const { role } = useAuth();
  const isAdmin = role === "Admin";
  const [filters, setFilters] = useState<AdminBookingFilters>({});
  const [page, setPage] = useState(1);
  const [issuePage, setIssuePage] = useState(1);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState<{
    customerName: string;
    managerId: string;
    eventDateFrom: string;
    eventDateTo: string;
    bookingStatus: string;
    eventProgress: string;
    paymentOutcome: string;
    attemptStatus: string;
  }>({
    customerName: "",
    managerId: "",
    eventDateFrom: "",
    eventDateTo: "",
    bookingStatus: "",
    eventProgress: "",
    paymentOutcome: "",
    attemptStatus: "",
  });

  const bookings = useApiResource<BookingDto[]>(
    () => getAdminBookings({ ...filters, page, limit: PAGE_SIZE }),
    [filters, page],
    isAdmin,
  );
  const issues = useApiResource<BookingIssueDto[]>(
    () => getAdminBookingIssues({ page: issuePage, limit: ISSUE_PAGE_SIZE }),
    [issuePage],
    isAdmin,
  );
  const awaiting = useApiResource<BookingDto[]>(
    () =>
      getAdminBookings({
        bookingStatus: "Confirmed",
        eventProgress: "Completed",
        paymentOutcome: "Awaiting Payment",
        limit: 100,
      }),
    [],
    isAdmin,
  );
  const attempts = useApiResource<PaymentAttemptDto[]>(
    () => getAdminPaymentAttempts({ limit: 100 } as AdminPaymentAttemptFilters),
    [],
    isAdmin,
  );
  const managers = useApiResource<UserSummaryDto[]>(
    () => getAdminManagers({ limit: 100 }),
    [],
    isAdmin,
  );

  const managerById = useMemo(() => {
    const map = new Map<string, UserSummaryDto>();
    for (const manager of managers.data ?? []) {
      map.set(manager.id, manager);
    }
    return map;
  }, [managers.data]);

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

  const allBookings = bookings.data ?? [];
  const awaitingPayment = awaiting.data ?? [];
  const pagination = bookings.meta?.pagination ?? null;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const total = pagination?.total ?? allBookings.length;
  const issueRows = issues.data ?? [];
  const issuePagination = issues.meta?.pagination ?? null;
  const issueCurrentPage = issuePagination?.page ?? issuePage;
  const issueTotalPages = issuePagination?.totalPages ?? 0;
  const issueTotal = issuePagination?.total ?? issueRows.length;

  function managerLabel(managerId: string): string {
    const manager = managerById.get(managerId);
    return manager ? managerOptionLabel(manager) : managerId;
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      draft.eventDateFrom &&
      draft.eventDateTo &&
      draft.eventDateFrom > draft.eventDateTo
    ) {
      setValidationMessage("Event date from cannot be after event date to.");
      return;
    }
    setValidationMessage(null);
    const from = eventDateStart(draft.eventDateFrom);
    const to = eventDateEnd(draft.eventDateTo);
    setFilters({
      ...(draft.customerName.trim() ? { customerName: draft.customerName.trim() } : {}),
      ...(draft.managerId ? { managerId: draft.managerId } : {}),
      ...(from ? { eventDateFrom: from } : {}),
      ...(to ? { eventDateTo: to } : {}),
      ...(draft.bookingStatus ? { bookingStatus: draft.bookingStatus } : {}),
      ...(draft.eventProgress ? { eventProgress: draft.eventProgress } : {}),
      ...(draft.paymentOutcome ? { paymentOutcome: draft.paymentOutcome } : {}),
      ...(draft.attemptStatus ? { attemptStatus: draft.attemptStatus } : {}),
    });
    setPage(1);
  }

  function resetFilters() {
    setDraft({
      customerName: "",
      managerId: "",
      eventDateFrom: "",
      eventDateTo: "",
      bookingStatus: "",
      eventProgress: "",
      paymentOutcome: "",
      attemptStatus: "",
    });
    setValidationMessage(null);
    setFilters({});
    setPage(1);
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Platform booking oversight"
        title="Bookings and transactions."
        description="Platform-wide booking oversight. Booking status, event progress, individual attempt status, and booking payment outcome remain separate; reported issues can be reviewed without changing booking or payment records."
      />

      <section aria-labelledby="admin-booking-issues-title" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="admin-booking-issues-title" className="font-serif text-2xl text-ink">
              Reported booking issues
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-ink-muted">
              Reports submitted by Customers for their own bookings. Open a booking to inspect
              complete booking/payment details and add internal handling notes. Reports do not
              change booking, payment, or account states.
            </p>
          </div>
          <span className="w-fit rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-muted">
            {issues.loading ? "Loading..." : `${issueTotal} ${issueTotal === 1 ? "report" : "reports"}`}
          </span>
        </div>

        {issues.loading ? (
          <DashboardLoading label="Loading reported booking issues..." />
        ) : issues.error ? (
          <DashboardError message={issues.error} onRetry={() => void issues.reload()} />
        ) : (
          <DataTable
            caption="Customer-reported booking issues"
            getRowKey={(issue) => issue.id}
            rows={issueRows}
            empty="No booking issues have been reported."
            columns={[
              {
                key: "submitted",
                header: "Submitted",
                render: (issue) => issue.createdAt.slice(0, 16).replace("T", " "),
              },
              {
                key: "booking",
                header: "Booking",
                render: (issue) => (
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {issue.booking?.packageName ?? issue.bookingId}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {issue.booking?.bookingReference ?? "Booking reference unavailable"}
                      {issue.booking?.customerName ? ` - ${issue.booking.customerName}` : ""}
                    </p>
                    {issue.booking?.eventDate ? (
                      <p className="text-xs text-ink-muted">
                        Event {issue.booking.eventDate.slice(0, 10)}
                      </p>
                    ) : null}
                  </div>
                ),
              },
              {
                key: "issue",
                header: "Issue description",
                render: (issue) => (
                  <span className="block max-w-md whitespace-pre-wrap break-words text-sm">
                    {issue.description}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (issue) => (
                  <StatusBadge
                    label={issue.status}
                    tone={issue.status === "Resolved" ? "success" : "warning"}
                  />
                ),
              },
              {
                key: "notes",
                header: "Internal notes",
                render: (issue) => (
                  <span className="whitespace-nowrap text-sm">
                    {issue.adminNotes.length} {issue.adminNotes.length === 1 ? "note" : "notes"}
                  </span>
                ),
              },
              {
                key: "actions",
                header: "Actions",
                render: (issue) => (
                  <Link
                    href={`/dashboard/admin/bookings/${encodeURIComponent(issue.bookingId)}`}
                    className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                  >
                    Open booking
                  </Link>
                ),
              },
            ]}
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {issues.loading
              ? "Loading reported issues..."
              : `Showing ${issueRows.length} of ${issueTotal} ${issueTotal === 1 ? "report" : "reports"}.`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink-muted">
              {issueTotalPages > 0
                ? `Page ${issueCurrentPage} of ${issueTotalPages}`
                : "Page 1 of 1"}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIssuePage((current) => Math.max(1, current - 1))}
              disabled={issues.loading || issueCurrentPage <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIssuePage((current) => current + 1)}
              disabled={issues.loading || issueCurrentPage >= issueTotalPages}
            >
              Next
            </button>
          </div>
        </div>
        <p className="field-hint">
          No issue categories, fraud scores, automatic detection, or automatic booking/payment
          actions are applied. Multiple reports for the same booking are stored separately.
          Open/Resolved tracking changes only the issue record; booking and payment state stay
          independent.
        </p>
      </section>

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-filters-title">
        <h2 id="admin-filters-title" className="text-base font-bold text-ink">
          Search and filters
        </h2>
        <form onSubmit={applyFilters} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="adm-search" className="field-label">Customer name</label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="adm-search"
                type="search"
                className="field-input pl-10"
                maxLength={120}
                value={draft.customerName}
                onChange={(e) => setDraft({ ...draft, customerName: e.target.value })}
                placeholder="Search name"
              />
            </div>
          </div>
          <div>
            <label htmlFor="adm-manager" className="field-label">Catering manager</label>
            <select
              id="adm-manager"
              className="field-input"
              value={draft.managerId}
              disabled={managers.loading}
              aria-busy={managers.loading}
              onChange={(e) => setDraft({ ...draft, managerId: e.target.value })}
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
          <div>
            <label htmlFor="adm-date-from" className="field-label">Event date from</label>
            <input
              id="adm-date-from"
              type="date"
              className="field-input"
              value={draft.eventDateFrom}
              onChange={(e) => setDraft({ ...draft, eventDateFrom: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="adm-date-to" className="field-label">Event date to</label>
            <input
              id="adm-date-to"
              type="date"
              className="field-input"
              value={draft.eventDateTo}
              onChange={(e) => setDraft({ ...draft, eventDateTo: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="adm-status" className="field-label">Booking status</label>
            <select
              id="adm-status"
              className="field-input"
              value={draft.bookingStatus}
              onChange={(e) => setDraft({ ...draft, bookingStatus: e.target.value })}
            >
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="adm-progress" className="field-label">Event progress</label>
            <select
              id="adm-progress"
              className="field-input"
              value={draft.eventProgress}
              onChange={(e) => setDraft({ ...draft, eventProgress: e.target.value })}
            >
              <option value="">All progress states</option>
              {EVENT_PROGRESS.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="adm-payment" className="field-label">Payment status (booking)</label>
            <select
              id="adm-payment"
              className="field-input"
              value={draft.paymentOutcome}
              onChange={(e) => setDraft({ ...draft, paymentOutcome: e.target.value })}
            >
              <option value="">All outcomes</option>
              {PAYMENT_OUTCOMES.map((outcome) => <option key={outcome} value={outcome}>{outcome}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="adm-attempt-status" className="field-label">Payment attempt status</label>
            <select
              id="adm-attempt-status"
              className="field-input"
              value={draft.attemptStatus}
              onChange={(e) => setDraft({ ...draft, attemptStatus: e.target.value })}
            >
              <option value="">All attempt statuses</option>
              {ATTEMPT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-end gap-3 lg:col-span-3">
            <button type="submit" className="btn-primary w-fit">Apply filters</button>
            <button type="button" className="btn-secondary w-fit" onClick={resetFilters}>Reset</button>
          </div>
        </form>
        {validationMessage && (
          <p className="field-error mt-3" role="alert">
            {validationMessage}
          </p>
        )}
        <p className="field-hint mt-3">
          Search, filters, date range, attempt status, and pagination are applied by the Admin bookings API.
        </p>
      </section>

      <section aria-labelledby="admin-bookings-title" className="space-y-4">
        <h2 id="admin-bookings-title" className="font-serif text-2xl text-ink">
          Platform bookings ({total})
        </h2>
        {bookings.loading ? (
          <DashboardLoading label="Loading bookings..." />
        ) : bookings.error ? (
          <DashboardError message={bookings.error} onRetry={() => void bookings.reload()} />
        ) : (
          <DataTable
            caption="Platform-wide bookings"
            getRowKey={(booking) => booking.id}
            rows={allBookings}
            empty="No bookings match the current filters."
            columns={[
              {
                key: "customer",
                header: "Customer / manager",
                render: (b) => (
                  <div>
                    <p className="font-semibold">{b.customerSnapshot?.name ?? b.customerId}</p>
                    <p className="text-xs text-ink-muted">{managerLabel(b.managerId)}</p>
                  </div>
                ),
              },
              {
                key: "package",
                header: "Package / event",
                render: (b) => (
                  <div>
                    <p className="font-semibold">{b.packageSnapshot.packageName}</p>
                    <p className="text-xs text-ink-muted">{b.event.eventType}</p>
                  </div>
                ),
              },
              { key: "date", header: "Event date", render: (b) => b.event.eventDate.slice(0, 10) },
              {
                key: "total",
                header: "Snapshot total",
                render: (b) => formatBdt(Number(b.pricingSnapshot.totalAmount) || 0),
              },
              {
                key: "status",
                header: "Booking status",
                render: (b) => <StatusBadge label={b.bookingStatus} />,
              },
              {
                key: "progress",
                header: "Event progress",
                render: (b) => <StatusBadge label={b.eventProgress} />,
              },
              {
                key: "payment",
                header: "Payment outcome",
                render: (b) => <StatusBadge label={b.bookingPaymentOutcome} />,
              },
              {
                key: "actions",
                header: "Actions",
                render: (b) => (
                  <Link
                    href={`/dashboard/admin/bookings/${encodeURIComponent(b.id)}`}
                    className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                  >
                    View details
                  </Link>
                ),
              },
            ]}
          />
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {bookings.loading
              ? "Loading bookings..."
              : `Showing ${allBookings.length} of ${total} ${total === 1 ? "booking" : "bookings"}.`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink-muted">
              {totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : "Page 1 of 1"}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={bookings.loading || currentPage <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => current + 1)}
              disabled={bookings.loading || currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
        <p className="field-hint">
          No exceptional booking-status or payment control is provided. Reported issues are
          reviewed through the dedicated section above; adding an internal note never changes
          booking, event, payment, refund, cancellation, or account state.
        </p>
      </section>

      <section aria-labelledby="admin-awaiting-title" className="space-y-4">
        <h2 id="admin-awaiting-title" className="font-serif text-2xl text-ink">
          Completed bookings awaiting payment ({awaitingPayment.length})
        </h2>
        {awaiting.loading ? (
          <DashboardLoading label="Loading completed bookings..." />
        ) : awaiting.error ? (
          <DashboardError message={awaiting.error} onRetry={() => void awaiting.reload()} />
        ) : (
          <DataTable
            caption="Confirmed + Completed with no verified successful payment"
            getRowKey={(booking) => booking.id}
            rows={awaitingPayment}
            empty="No completed bookings are awaiting payment."
            columns={[
              { key: "ref", header: "Booking", render: (b) => b.bookingReference },
              { key: "customer", header: "Customer", render: (b) => b.customerSnapshot?.name ?? b.customerId },
              { key: "manager", header: "Manager", render: (b) => managerLabel(b.managerId) },
              { key: "total", header: "Snapshot total", render: (b) => formatBdt(Number(b.pricingSnapshot.totalAmount) || 0) },
              {
                key: "progress",
                header: "Event progress",
                render: (b) => <StatusBadge label={b.eventProgress} />,
              },
              {
                key: "actions",
                header: "Actions",
                render: (b) => (
                  <Link
                    href={`/dashboard/admin/bookings/${encodeURIComponent(b.id)}`}
                    className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                  >
                    View details
                  </Link>
                ),
              },
            ]}
          />
        )}
        <p className="field-hint">
          Failed attempts do not remove a booking from this view unless a later attempt is
          successfully verified.
        </p>
      </section>

      <section aria-labelledby="admin-transactions-title" className="space-y-4">
        <div>
          <h2 id="admin-transactions-title" className="font-serif text-2xl text-ink">
            Transaction monitoring
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Read-only attempt monitoring. Failed attempts are excluded from Revenue Received,
            and Refunded status (where present) is display/monitoring only with no refund
            initiation or approval workflow.
          </p>
        </div>
        {attempts.loading ? (
          <DashboardLoading label="Loading payment attempts..." />
        ) : attempts.error ? (
          <DashboardError message={attempts.error} onRetry={() => void attempts.reload()} />
        ) : (
          <DataTable
            caption="Payment attempts through Stripe Checkout"
            getRowKey={(attempt) => attempt.id}
            rows={attempts.data ?? []}
            empty="No payment attempts have been recorded."
            columns={[
              { key: "booking", header: "Booking", render: (a) => a.bookingId },
              { key: "customer", header: "Customer", render: (a) => a.customerId },
              { key: "manager", header: "Manager", render: (a) => a.managerId },
              { key: "amount", header: "Amount", render: (a) => `${formatBdt(Number(a.amount) || 0)} ${a.currency}` },
              { key: "method", header: "Payment method", render: (a) => a.paymentMethod ?? "Not available" },
              {
                key: "attempt",
                header: "Attempt status",
                render: (a) => <StatusBadge label={a.attemptStatus} />,
              },
              {
                key: "internal",
                header: "Internal transaction ID",
                render: (a) => <span className="font-mono text-xs">{a.internalTransactionId}</span>,
              },
              {
                key: "provider",
                header: "Provider transaction ID",
                render: (a) => a.providerTransactionId ?? "Not available",
              },
              { key: "date", header: "Created", render: (a) => a.createdAt.slice(0, 10) },
            ]}
          />
        )}
        <p className="field-hint">
          Admins cannot manually mark payments as paid, initiate payments, or start refunds.
        </p>
      </section>
    </div>
  );
}
