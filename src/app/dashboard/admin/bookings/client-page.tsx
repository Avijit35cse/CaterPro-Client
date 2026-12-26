"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import {
  getAdminBookings,
  getAdminManagers,
  getAdminPaymentAttempts,
} from "@/lib/admin-client";
import type { AdminBookingFilters, AdminPaymentAttemptFilters } from "@/lib/admin-client";
import type { BookingDto, PaymentAttemptDto, UserSummaryDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const BOOKING_STATUSES = ["Pending", "Confirmed", "Rejected", "Cancelled"];
const EVENT_PROGRESS = ["Not Applicable", "Not Started", "Preparation", "In Progress", "Completed"];
const PAYMENT_OUTCOMES = ["Awaiting Payment", "Paid"];

function managerOptionLabel(manager: UserSummaryDto): string {
  return (
    manager.businessProfile?.businessName ??
    manager.name ??
    manager.email ??
    manager.id
  );
}

export default function AdminBookingsClientPage() {
  const { role } = useAuth();
  const isAdmin = role === "Admin";
  const [filters, setFilters] = useState<AdminBookingFilters>({ limit: 100 });
  const [draft, setDraft] = useState<{
    customerName: string;
    managerId: string;
    eventDateFrom: string;
    bookingStatus: string;
    eventProgress: string;
    paymentOutcome: string;
  }>({
    customerName: "",
    managerId: "",
    eventDateFrom: "",
    bookingStatus: "",
    eventProgress: "",
    paymentOutcome: "",
  });

  const bookings = useApiResource<BookingDto[]>(
    () => getAdminBookings(filters),
    [filters],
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

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

  const allBookings = bookings.data ?? [];
  const awaitingPayment = allBookings.filter(
    (booking) =>
      booking.bookingStatus === "Confirmed" &&
      booking.eventProgress === "Completed" &&
      booking.bookingPaymentOutcome !== "Paid",
  );

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({
      limit: 100,
      ...(draft.customerName.trim() ? { customerName: draft.customerName.trim() } : {}),
      ...(draft.managerId ? { managerId: draft.managerId } : {}),
      ...(draft.eventDateFrom ? { eventDateFrom: draft.eventDateFrom } : {}),
      ...(draft.bookingStatus ? { bookingStatus: draft.bookingStatus } : {}),
      ...(draft.eventProgress ? { eventProgress: draft.eventProgress } : {}),
      ...(draft.paymentOutcome ? { paymentOutcome: draft.paymentOutcome } : {}),
    });
  }

  function resetFilters() {
    setDraft({
      customerName: "",
      managerId: "",
      eventDateFrom: "",
      bookingStatus: "",
      eventProgress: "",
      paymentOutcome: "",
    });
    setFilters({ limit: 100 });
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Platform booking oversight"
        title="Bookings and transactions."
        description="Platform-wide read-only oversight. Booking status, event progress, individual attempt status, and booking payment outcome are kept separate; no exception status transitions are offered."
      />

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
            <label htmlFor="adm-date" className="field-label">Event date from</label>
            <input
              id="adm-date"
              type="date"
              className="field-input"
              value={draft.eventDateFrom}
              onChange={(e) => setDraft({ ...draft, eventDateFrom: e.target.value })}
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
            <label htmlFor="adm-payment" className="field-label">Payment outcome</label>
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
          <div className="flex flex-wrap items-end gap-3 lg:col-span-3">
            <button type="submit" className="btn-primary w-fit">Apply filters</button>
            <button type="button" className="btn-secondary w-fit" onClick={resetFilters}>Reset</button>
          </div>
        </form>
      </section>

      <section aria-labelledby="admin-bookings-title" className="space-y-4">
        <h2 id="admin-bookings-title" className="font-serif text-2xl text-ink">
          Platform bookings ({allBookings.length})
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
                    <p className="text-xs text-ink-muted">{b.managerId}</p>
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
            ]}
          />
        )}
        <p className="field-hint">
          No exceptional status-change control is provided. Admin handling of reported booking
          issues and inappropriate/fraudulent activity requires approved policies; report
          fields, categories, status values, actor permissions, and resolution rules are
          PENDING.
        </p>
      </section>

      <section aria-labelledby="admin-awaiting-title" className="space-y-4">
        <h2 id="admin-awaiting-title" className="font-serif text-2xl text-ink">
          Completed bookings awaiting payment ({awaitingPayment.length})
        </h2>
        <DataTable
          caption="Confirmed + Completed with no verified successful payment"
          getRowKey={(booking) => booking.id}
          rows={awaitingPayment}
          empty="No completed bookings are awaiting payment."
          columns={[
            { key: "ref", header: "Booking", render: (b) => b.bookingReference },
            { key: "customer", header: "Customer", render: (b) => b.customerSnapshot?.name ?? b.customerId },
            { key: "manager", header: "Manager", render: (b) => b.managerId },
            { key: "total", header: "Snapshot total", render: (b) => formatBdt(Number(b.pricingSnapshot.totalAmount) || 0) },
            {
              key: "progress",
              header: "Event progress",
              render: (b) => <StatusBadge label={b.eventProgress} />,
            },
          ]}
        />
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
            caption="Payment attempts through SSLCommerz"
            getRowKey={(attempt) => attempt.id}
            rows={attempts.data ?? []}
            empty="No payment attempts have been recorded."
            columns={[
              { key: "booking", header: "Booking", render: (a) => a.bookingId },
              { key: "customer", header: "Customer", render: (a) => a.customerId },
              { key: "manager", header: "Manager", render: (a) => a.managerId },
              { key: "amount", header: "Amount", render: (a) => `${formatBdt(Number(a.amount) || 0)} ${a.currency}` },
              { key: "method", header: "Payment method", render: (a) => a.paymentMethod ?? "—" },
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
                header: "SSLCommerz transaction ID",
                render: (a) => a.providerTransactionId ?? "—",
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
