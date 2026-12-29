"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SpinnerIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import { getBookingById, getBookingPaymentAttempts } from "@/lib/customer-client";
import type { BookingDto, PaymentAttemptDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { decideBooking, updateEventProgress } from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";


const PROGRESS_SEQUENCE = ["Not Started", "Preparation", "In Progress", "Completed"] as const;

type NextProgress = "Preparation" | "In Progress" | "Completed";

export default function ManagerBookingDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return <ManagerBookingLoader params={params} />;
}

function ManagerBookingLoader({ params }: { readonly params: Promise<{ id: string }> }) {
  const { role } = useAuth();
  const isManager = role === "Catering Manager";
  const [busy, setBusy] = useState<string | null>(null);
  const { showToast } = useToast();

  const bookingResource = useApiResource<BookingDto>(
    async () => {
      const { id } = await params;
      return getBookingById(id);
    },
    [],
    isManager,
  );

  const attemptsResource = useApiResource<PaymentAttemptDto[]>(
    async () => {
      const { id } = await params;
      return getBookingPaymentAttempts(id);
    },
    [],
    isManager,
  );

  if (!isManager) return <DashboardLoading label="Confirming your role..." />;
  if (bookingResource.loading) return <DashboardLoading label="Loading booking..." />;
  if (bookingResource.error) {
    return <DashboardError message={bookingResource.error} onRetry={() => void bookingResource.reload()} />;
  }
  const booking = bookingResource.data;
  if (!booking) return <DashboardError message="Booking not found." />;

  const currentIndex = PROGRESS_SEQUENCE.indexOf(
    booking.eventProgress as (typeof PROGRESS_SEQUENCE)[number],
  );
  const nextProgress: NextProgress | null =
    booking.bookingStatus === "Confirmed" &&
    currentIndex >= 0 &&
    currentIndex < PROGRESS_SEQUENCE.length - 1
      ? (PROGRESS_SEQUENCE[currentIndex + 1] as NextProgress)
      : null;

  async function handleDecision(decision: "Accept" | "Reject") {
    setBusy(decision);
    const result = await decideBooking(booking!.id, decision);
    setBusy(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Decision failed", description: describeApiError(result) });
      return;
    }
    showToast({
      tone: decision === "Accept" ? "success" : "info",
      title: decision === "Accept" ? "Booking confirmed" : "Booking rejected",
    });
    await bookingResource.reload();
  }

  async function handleProgress() {
    if (!nextProgress) return;
    setBusy("progress");
    const result = await updateEventProgress(booking!.id, nextProgress);
    setBusy(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Progress update failed", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: `Event progress: ${result.data.eventProgress}` });
    await bookingResource.reload();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">Booking {booking.bookingReference}</p>
          <h1 className="mt-2 font-serif text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-ink">
            {booking.packageSnapshot.packageName}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Customer: {booking.customerSnapshot?.name ?? "Customer"}
          </p>
        </div>
        <Link href="/dashboard/manager/bookings" className="btn-secondary w-fit">
          Back to bookings
        </Link>
      </div>

      <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-decision-title">
        <h2 id="manager-decision-title" className="font-serif text-2xl text-ink">
          Decision and event progress
        </h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="field-label">Booking status</dt>
            <dd><StatusBadge label={booking.bookingStatus} /></dd>
          </div>
          <div>
            <dt className="field-label">Event progress</dt>
            <dd><StatusBadge label={booking.eventProgress} /></dd>
          </div>
          <div>
            <dt className="field-label">Payment outcome</dt>
            <dd><StatusBadge label={booking.bookingPaymentOutcome} /></dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          {booking.bookingStatus === "Pending" && (
            <>
              <ConfirmationDialog
                triggerLabel="Reject request"
                title="Reject this booking request?"
                description="Only Pending bookings can be accepted or rejected. No price negotiation is available."
                confirmLabel="Confirm rejection"
                busy={busy === "Reject"}
                onConfirm={() => handleDecision("Reject")}
              />
              <button
                type="button"
                className="btn-primary"
                disabled={busy !== null}
                onClick={() => void handleDecision("Accept")}
              >
                {busy === "Accept" && <SpinnerIcon className="h-4 w-4 animate-spin" />}
                Accept and confirm
              </button>
            </>
          )}

          {nextProgress && (
            <ConfirmationDialog
              triggerLabel={`Advance progress to ${nextProgress}`}
              title={`Move event progress to ${nextProgress}?`}
              description={
                nextProgress === "Completed"
                  ? "Completion enables customer full payment and reviews, while booking status stays Confirmed."
                  : "Progress follows the normal sequence Not Started -> Preparation -> In Progress -> Completed."
              }
              confirmLabel={`Set ${nextProgress}`}
              busy={busy === "progress"}
              onConfirm={handleProgress}
            />
          )}
        </div>
        <p className="field-hint mt-4">
          Managers cannot mark payments as paid, cancel bookings, or change immutable pricing
          snapshots.
        </p>
      </section>

      <section className="surface-card p-6 sm:p-7" aria-labelledby="booking-info-title">
        <h2 id="booking-info-title" className="font-serif text-2xl text-ink">
          Customer, package, event, and immutable pricing snapshot
        </h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="field-label">Customer</dt>
            <dd className="text-sm">{booking.customerSnapshot?.name ?? "Customer"}</dd>
          </div>
          {Object.entries(booking.customerSnapshot ?? {})
            .filter(([key]) => key !== "name")
            .map(([key, value]) => (
              <div key={key}>
                <dt className="field-label capitalize">{key.replace(/([A-Z])/g, " $1")}</dt>
                <dd className="text-sm">{value}</dd>
              </div>
            ))}
          <div>
            <dt className="field-label">Booking reference</dt>
            <dd className="text-sm font-mono">{booking.bookingReference}</dd>
          </div>
          <div>
            <dt className="field-label">Package</dt>
            <dd className="text-sm">{booking.packageSnapshot.packageName}</dd>
          </div>
          {booking.packageSnapshot.categoryName && (
            <div>
              <dt className="field-label">Category</dt>
              <dd className="text-sm">{booking.packageSnapshot.categoryName}</dd>
            </div>
          )}
          <div>
            <dt className="field-label">Event type</dt>
            <dd className="text-sm">{booking.event.eventType}</dd>
          </div>
          <div>
            <dt className="field-label">Event date</dt>
            <dd className="text-sm">{booking.event.eventDate.slice(0, 10)}</dd>
          </div>
          <div>
            <dt className="field-label">Location</dt>
            <dd className="text-sm">{booking.event.location}</dd>
          </div>
          <div>
            <dt className="field-label">Guest count</dt>
            <dd className="text-sm">{booking.pricingSnapshot.guestCount}</dd>
          </div>
          <div>
            <dt className="field-label">Snapshot price per person</dt>
            <dd className="text-sm">{formatBdt(Number(booking.pricingSnapshot.pricePerPerson) || 0)}</dd>
          </div>
          <div>
            <dt className="field-label">Immutable total</dt>
            <dd className="text-sm font-semibold">
              {formatBdt(Number(booking.pricingSnapshot.totalAmount) || 0)} {booking.pricingSnapshot.currency}
            </dd>
          </div>
          {booking.event.specialRequirements && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="field-label">Special requirements</dt>
              <dd className="text-sm text-ink-muted">{booking.event.specialRequirements}</dd>
            </div>
          )}
          {booking.packageSnapshot.description && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="field-label">Package description</dt>
              <dd className="text-sm leading-7 text-ink-muted">
                {booking.packageSnapshot.description}
              </dd>
            </div>
          )}
          {booking.packageSnapshot.menuItems.length > 0 && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="field-label">Package menu</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {booking.packageSnapshot.menuItems.map((item) => (
                  <span
                    key={item.menuItemId}
                    className="rounded-full border border-line bg-paper/60 px-3 py-1 text-xs text-ink-muted"
                  >
                    {item.name} ({item.foodCategory})
                    {item.price
                      ? ` - informational item price: ${formatBdt(Number(item.price) || 0)}`
                      : ""}
                  </span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {((booking.bookingStatusHistory?.length ?? 0) > 0 ||
        (booking.eventProgressHistory?.length ?? 0) > 0) && (
        <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-history-title">
          <h2 id="manager-history-title" className="font-serif text-2xl text-ink">
            Booking and event history
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {(booking.bookingStatusHistory?.length ?? 0) > 0 && (
              <div>
                <h3 className="text-sm font-bold text-ink">Booking status changes</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {booking.bookingStatusHistory?.map((entry, index) => (
                    <li
                      key={`${entry.changedAt}-${entry.to}-${index}`}
                      className="rounded-lg border border-line px-3 py-2"
                    >
                      <span className="font-medium text-ink">{entry.from}</span> to{" "}
                      <span className="font-medium text-ink">{entry.to}</span>
                      <span className="ml-2 text-xs">
                        {entry.changedAt.slice(0, 16).replace("T", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(booking.eventProgressHistory?.length ?? 0) > 0 && (
              <div>
                <h3 className="text-sm font-bold text-ink">Event progress changes</h3>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {booking.eventProgressHistory?.map((entry, index) => (
                    <li
                      key={`${entry.changedAt}-${entry.to}-${index}`}
                      className="rounded-lg border border-line px-3 py-2"
                    >
                      <span className="font-medium text-ink">{entry.from}</span> to{" "}
                      <span className="font-medium text-ink">{entry.to}</span>
                      <span className="ml-2 text-xs">
                        {entry.changedAt.slice(0, 16).replace("T", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="space-y-4" aria-labelledby="manager-attempts-title">
        <h2 id="manager-attempts-title" className="font-serif text-2xl text-ink">
          Payment attempts
        </h2>
        {attemptsResource.loading ? (
          <DashboardLoading label="Loading payment attempts..." />
        ) : attemptsResource.error ? (
          <DashboardError message={attemptsResource.error} onRetry={() => void attemptsResource.reload()} />
        ) : (
          <DataTable
            caption="Payment attempts for this booking"
            getRowKey={(attempt) => attempt.id}
            rows={attemptsResource.data ?? []}
            empty="No payment attempts have been created for this booking."
            columns={[
              { key: "transaction", header: "Internal transaction ID", render: (a) => <span className="font-mono text-xs">{a.internalTransactionId}</span> },
              { key: "amount", header: "Amount", render: (a) => `${formatBdt(Number(a.amount) || 0)} ${a.currency}` },
              { key: "status", header: "Attempt status", render: (a) => <StatusBadge label={a.attemptStatus} /> },
              { key: "initiated", header: "Initiated", render: (a) => a.initiatedAt.slice(0, 16).replace("T", " ") },
              { key: "verified", header: "Verified", render: (a) => a.verifiedAt ? a.verifiedAt.slice(0, 16).replace("T", " ") : "N/A" },
            ]}
          />
        )}
      </section>
    </div>
  );
}
