"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { FormField } from "@/components/ui/form-field";
import { ArrowRightIcon, SpinnerIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import {
  addAdminBookingIssueNote,
  getAdminBookingById,
  getAdminBookingIssues,
  updateAdminBookingIssueStatus,
} from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { AdminBookingDetailDto, BookingIssueDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

type AdminBookingDetailPageProps = {
  readonly params: Promise<{ id: string }>;
};

function formatTimestamp(value: string | undefined): string {
  if (!value) return "Not recorded";
  return value.slice(0, 16).replace("T", " ");
}

function optionalText(value: string | undefined): string {
  return value?.trim() || "Not available";
}

export default function AdminBookingDetailClientPage({
  params,
}: AdminBookingDetailPageProps) {
  const { role } = useAuth();
  const isAdmin = role === "Admin";

  const booking = useApiResource<AdminBookingDetailDto>(
    async () => {
      const { id } = await params;
      return getAdminBookingById(id);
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
        eyebrow="Booking oversight"
        title="Booking details."
        description="Admin view of booking, customer, manager, package, event, pricing, status history, payment-attempt, and reported-issue information. Booking and payment records remain read-only; internal issue notes do not change them."
        actions={
          <Link href="/dashboard/admin/bookings" className="btn-secondary w-fit">
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to bookings
          </Link>
        }
      />

      {booking.loading ? (
        <DashboardLoading label="Loading booking details..." />
      ) : booking.error ? (
        <DashboardError message={booking.error} onRetry={() => void booking.reload()} />
      ) : !booking.data ? (
        <EmptyState
          title="Booking not found"
          description="This booking could not be found or is not available to the Admin account."
          action={
            <Link href="/dashboard/admin/bookings" className="btn-secondary w-fit">
              Back to bookings
            </Link>
          }
        />
      ) : (
        <>
          <BookingDetails booking={booking.data} />
          <BookingIssuesSection bookingId={booking.data.id} />
        </>
      )}
    </div>
  );
}

function BookingDetails({
  booking,
}: {
  readonly booking: AdminBookingDetailDto;
}) {
  const managerBusiness = booking.packageSnapshot.managerBusiness;
  const customerName = booking.customerSnapshot?.name;

  return (
    <>
      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-overview-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="admin-booking-overview-title" className="text-base font-semibold text-[#442E13]">
              Booking overview
            </h2>
            <p className="mt-1 text-xs leading-5 text-[#675A4A]">
              Status, event progress, and booking payment outcome are separate backend fields.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge label={booking.bookingStatus} />
            <StatusBadge label={booking.eventProgress} />
            <StatusBadge label={booking.bookingPaymentOutcome} />
          </div>
        </div>

        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Booking reference" value={booking.bookingReference} mono />
          <DetailItem label="Booking ID" value={booking.id} mono />
          <DetailItem label="Created at" value={formatTimestamp(booking.createdAt)} />
          <DetailItem label="Updated at" value={formatTimestamp(booking.updatedAt)} />
          <DetailItem
            label="Snapshot total"
            value={`${formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0)} ${booking.pricingSnapshot.currency}`}
          />
          <DetailItem
            label="Price per person"
            value={formatBdt(Number(booking.pricingSnapshot.pricePerPerson) || 0)}
          />
          <DetailItem label="Guest count" value={String(booking.pricingSnapshot.guestCount)} />
          <DetailItem
            label="Price snapshot calculated at"
            value={formatTimestamp(booking.pricingSnapshot.calculatedAt)}
          />
          <DetailItem
            label="Verified payment"
            value={
              booking.verifiedPayment
                ? `${formatBdt(Number(booking.verifiedPayment.amount) || 0)} at ${formatTimestamp(booking.verifiedPayment.verifiedAt)}`
                : "Not recorded"
            }
          />
        </dl>
      </section>

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-people-title">
        <h2 id="admin-booking-people-title" className="text-base font-semibold text-[#442E13]">
          Customer and manager
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <DetailItem label="Customer name" value={optionalText(customerName)} />
          <DetailItem label="Customer ID" value={booking.customerId} mono />
          <DetailItem label="Manager ID" value={booking.managerId} mono />
          <DetailItem
            label="Manager business name"
            value={optionalText(managerBusiness?.businessName)}
          />
          <DetailItem
            label="Manager contact"
            value={optionalText(managerBusiness?.contactNumber)}
          />
          <DetailItem label="Manager address" value={optionalText(managerBusiness?.address)} />
          <DetailItem
            label="Manager business description"
            value={optionalText(managerBusiness?.description)}
          />
        </dl>
      </section>

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-package-title">
        <h2 id="admin-booking-package-title" className="text-base font-semibold text-[#442E13]">
          Package snapshot and menu
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Package name" value={booking.packageSnapshot.packageName} />
          <DetailItem label="Package ID" value={booking.packageId} mono />
          <DetailItem
            label="Category"
            value={optionalText(booking.packageSnapshot.categoryName)}
          />
          <div className="min-w-0 sm:col-span-2 lg:col-span-3">
            <DetailItem
              label="Package description"
              value={optionalText(booking.packageSnapshot.description)}
            />
          </div>
        </dl>
        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#675A4A]">
            Included menu items
          </h3>
          {booking.packageSnapshot.menuItems.length === 0 ? (
            <p className="field-hint mt-2">No menu items were recorded in this booking snapshot.</p>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {booking.packageSnapshot.menuItems.map((item) => (
                <li
                  key={item.menuItemId}
                  className="rounded-lg border border-line bg-[#F8F1E5] px-3 py-2 text-sm"
                >
                  <p className="font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-ink-muted">
                    {item.foodCategory}
                    {item.description ? ` - ${item.description}` : ""}
                  </p>
                  {item.price ? (
                    <p className="mt-1 text-xs text-ink-muted">
                      Informational item price: {formatBdt(Number(item.price) || 0)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-event-title">
        <h2 id="admin-booking-event-title" className="text-base font-semibold text-[#442E13]">
          Event details
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Event type" value={optionalText(booking.event.eventType)} />
          <DetailItem label="Event date" value={formatTimestamp(booking.event.eventDate)} />
          <DetailItem label="Location" value={optionalText(booking.event.location)} />
          <DetailItem
            label="Special requirements"
            value={optionalText(booking.event.specialRequirements)}
          />
        </dl>
      </section>

      {(booking.bookingStatusHistory?.length ?? 0) > 0 && (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-status-history-title">
          <h2 id="admin-booking-status-history-title" className="text-base font-semibold text-[#442E13]">
            Booking status history
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {booking.bookingStatusHistory?.map((entry, index) => (
              <li key={`${entry.changedAt}-${index}`} className="rounded-lg border border-line px-3 py-2">
                {entry.from ?? "None"} to {entry.to} at {formatTimestamp(entry.changedAt)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(booking.eventProgressHistory?.length ?? 0) > 0 && (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-progress-history-title">
          <h2 id="admin-booking-progress-history-title" className="text-base font-semibold text-[#442E13]">
            Event progress history
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {booking.eventProgressHistory?.map((entry, index) => (
              <li key={`${entry.changedAt}-${index}`} className="rounded-lg border border-line px-3 py-2">
                {entry.from ?? "None"} to {entry.to} at {formatTimestamp(entry.changedAt)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="admin-booking-payments-title" className="space-y-4">
        <div>
          <h2 id="admin-booking-payments-title" className="font-serif text-2xl text-ink">
            Payment attempts ({booking.paymentAttempts.length})
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Read-only payment attempts associated with this booking. Attempt status is separate
            from the booking payment outcome shown above.
          </p>
        </div>
        <DataTable
          caption="Payment attempts for this booking"
          getRowKey={(attempt) => attempt.id}
          rows={booking.paymentAttempts}
          empty="No payment attempts have been recorded for this booking."
          columns={[
            {
              key: "status",
              header: "Attempt status",
              render: (attempt) => <StatusBadge label={attempt.attemptStatus} />,
            },
            {
              key: "amount",
              header: "Amount",
              render: (attempt) =>
                `${formatBdt(Number(attempt.amount) || 0)} ${attempt.currency}`,
            },
            { key: "provider", header: "Provider", render: (attempt) => attempt.provider },
            {
              key: "method",
              header: "Payment method",
              render: (attempt) => optionalText(attempt.paymentMethod),
            },
            {
              key: "internal",
              header: "Internal transaction ID",
              render: (attempt) => <span className="font-mono text-xs">{attempt.internalTransactionId}</span>,
            },
            {
              key: "providerTransaction",
              header: "Provider transaction ID",
              render: (attempt) => optionalText(attempt.providerTransactionId),
            },
            {
              key: "created",
              header: "Initiated",
              render: (attempt) => formatTimestamp(attempt.initiatedAt),
            },
            {
              key: "verified",
              header: "Verified",
              render: (attempt) => formatTimestamp(attempt.verifiedAt),
            },
          ]}
        />
        <p className="field-hint">
          Reported booking issues are listed below. Admins may inspect this booking, track each
          issue as Open or Resolved, and record internal handling notes. Issue status and notes
          never change booking, payment, refund, cancellation, or account records.
        </p>
      </section>
    </>
  );
}

function BookingIssuesSection({ bookingId }: { readonly bookingId: string }) {
  const issues = useApiResource<BookingIssueDto[]>(
    () => getAdminBookingIssues({ bookingId, limit: 100 }),
    [bookingId],
  );
  const issueList = issues.data ?? [];

  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-booking-issues-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="admin-booking-issues-title" className="text-base font-semibold text-[#442E13]">
            Reported booking issues
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[#675A4A]">
            Customer reports linked to this booking. Internal handling notes are visible only to
            Admins and never modify booking, event, payment, refund, or account records.
          </p>
        </div>
        {!issues.loading && !issues.error ? (
          <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-muted">
            {issueList.length} {issueList.length === 1 ? "report" : "reports"}
          </span>
        ) : null}
      </div>

      <div className="mt-5">
        {issues.loading ? (
          <DashboardLoading label="Loading reported issues..." />
        ) : issues.error ? (
          <DashboardError message={issues.error} onRetry={() => void issues.reload()} />
        ) : issueList.length === 0 ? (
          <EmptyState
            title="No reported issues"
            description="No Customer issue reports have been submitted for this booking."
          />
        ) : (
          <ul className="space-y-4">
            {issueList.map((issue) => (
              <BookingIssueCard
                key={issue.id}
                issue={issue}
                onUpdated={() => issues.reload()}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function BookingIssueCard({
  issue,
  onUpdated,
}: {
  readonly issue: BookingIssueDto;
  readonly onUpdated: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function handleStatusChange(nextStatus: "Open" | "Resolved") {
    if (updatingStatus || issue.status === nextStatus) return;
    setUpdatingStatus(true);
    const result = await updateAdminBookingIssueStatus(issue.id, nextStatus);
    setUpdatingStatus(false);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Could not update issue status",
        description: describeApiError(result),
      });
      return;
    }
    showToast({
      tone: "success",
      title: nextStatus === "Resolved" ? "Issue marked resolved" : "Issue reopened",
      description: "Only the issue status changed; booking and payment records are unchanged.",
    });
    await onUpdated();
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      showToast({
        tone: "error",
        title: "Note is empty",
        description: "Enter an internal handling note before saving.",
      });
      return;
    }

    setSubmitting(true);
    const result = await addAdminBookingIssueNote(issue.id, trimmed);
    setSubmitting(false);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Could not add internal note",
        description: describeApiError(result),
      });
      return;
    }

    showToast({
      tone: "success",
      title: "Internal note added",
      description: "The note was appended without changing booking or payment state.",
    });
    setNote("");
    await onUpdated();
  }

  return (
    <li className="rounded-xl border border-line bg-[#F8F1E5] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#675A4A]">
          Reported {formatTimestamp(issue.createdAt)}
        </p>
        <p className="break-all font-mono text-[0.68rem] text-[#675A4A]">Issue {issue.id}</p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          label={issue.status}
          tone={issue.status === "Resolved" ? "success" : "warning"}
        />
        {issue.resolvedAt ? (
          <span className="text-xs text-[#675A4A]">
            Resolved {formatTimestamp(issue.resolvedAt)}
          </span>
        ) : null}
      </div>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#442E13]">
        {issue.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-secondary w-fit"
          disabled={updatingStatus}
          onClick={() =>
            void handleStatusChange(issue.status === "Resolved" ? "Open" : "Resolved")
          }
        >
          {updatingStatus
            ? "Updating..."
            : issue.status === "Resolved"
              ? "Reopen issue"
              : "Mark resolved"}
        </button>
        <p className="text-xs leading-5 text-[#675A4A]">
          Issue tracking only; booking and payment state are not changed.
        </p>
      </div>

      {issue.statusHistory.length > 0 ? (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#675A4A]">
            Status history
          </h3>
          <ul className="mt-2 space-y-1.5">
            {issue.statusHistory.map((entry, index) => (
              <li
                key={`${entry.changedAt}-${index}`}
                className="text-xs leading-5 text-[#675A4A]"
              >
                {entry.from} to {entry.to} - Admin {entry.changedBy} -{" "}
                {formatTimestamp(entry.changedAt)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#675A4A]">
          Internal Admin notes ({issue.adminNotes.length})
        </h3>
        {issue.adminNotes.length === 0 ? (
          <p className="mt-2 text-sm text-[#675A4A]">No internal handling notes recorded.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {issue.adminNotes.map((entry, index) => (
              <li
                key={`${entry.recordedAt}-${index}`}
                className="rounded-lg border border-line bg-white px-3 py-2"
              >
                <p className="whitespace-pre-wrap break-words text-sm text-[#442E13]">
                  {entry.note}
                </p>
                <p className="mt-1 font-mono text-[0.68rem] text-[#675A4A]">
                  Admin {entry.recordedBy} - {formatTimestamp(entry.recordedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form className="mt-4 space-y-3" noValidate onSubmit={handleAddNote}>
        <FormField
          id={`issue-note-${issue.id}`}
          label="Add internal handling note"
          hint="Visible only to Admins. This does not change booking, payment, or account state."
        >
          <textarea
            id={`issue-note-${issue.id}`}
            rows={3}
            maxLength={2000}
            className="field-input"
            value={note}
            disabled={submitting}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Record what was reviewed or what follow-up is needed."
          />
        </FormField>
        <button
          type="submit"
          className="btn-primary w-fit"
          disabled={submitting || note.trim().length === 0}
        >
          {submitting && <SpinnerIcon className="h-4 w-4 animate-spin" />}
          Add internal note
        </button>
      </form>
    </li>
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
