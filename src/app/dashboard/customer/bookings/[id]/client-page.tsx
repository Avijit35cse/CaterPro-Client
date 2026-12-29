"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon, InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import {
  cancelBooking,
  getBookingById,
  getBookingPaymentAttempts,
  initiatePayment,
  reportBookingIssue,
  submitReview,
  verifyPaymentAttempt,
} from "@/lib/customer-client";
import type { BookingDto, PaymentAttemptDto, PaymentInitiationDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";


function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `cp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function BookingDetailContent({ bookingId }: { readonly bookingId: string }) {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isCustomer = role === "Customer";
  const searchParams = useSearchParams();
  const paymentReturn = searchParams.get("payment");
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<PaymentInitiationDto | null>(null);
  const [rating, setRating] = useState("5");
  const [reviewText, setReviewText] = useState("");
  const [issueDescription, setIssueDescription] = useState("");

  const bookingResource = useApiResource<BookingDto>(
    () => getBookingById(bookingId),
    [bookingId],
    isCustomer,
  );
  const attemptsResource = useApiResource<PaymentAttemptDto[]>(
    () => getBookingPaymentAttempts(bookingId),
    [bookingId],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;
  if (bookingResource.loading) return <DashboardLoading label="Loading booking..." />;
  if (bookingResource.error) {
    return <DashboardError message={bookingResource.error} onRetry={() => void bookingResource.reload()} />;
  }
  const booking = bookingResource.data;
  if (!booking) return <DashboardError message="Booking not found." />;

  const attempts = attemptsResource.data ?? [];
  const isEligibleForPayment =
    booking.bookingStatus === "Confirmed" &&
    booking.eventProgress === "Completed" &&
    booking.bookingPaymentOutcome !== "Paid";

  async function handleCancel() {
    setPendingAction("cancel");
    const result = await cancelBooking(bookingId);
    setPendingAction(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Cancellation failed", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Booking cancelled" });
    await bookingResource.reload();
  }

  async function handleInitiatePayment() {
    setPendingAction("payment");
    const result = await initiatePayment(bookingId, newIdempotencyKey());
    setPendingAction(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Payment could not start", description: describeApiError(result) });
      return;
    }
    setCheckout(result.data);
    showToast({
      tone: "info",
      title: "Payment attempt created",
      description: "Complete the SSLCommerz checkout, then verify with the backend.",
    });
    await attemptsResource.reload();
  }

  async function handleVerifyPayment(attemptId: string) {
    setPendingAction("verify");
    const result = await verifyPaymentAttempt(attemptId);
    setPendingAction(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Verification failed", description: describeApiError(result) });
      return;
    }
    if (result.data.attemptStatus === "Paid") {
      showToast({ tone: "success", title: "Payment verified by backend" });
      setCheckout(null);
    } else {
      showToast({
        tone: "info",
        title: "Not paid yet",
        description: `Attempt status is ${result.data.attemptStatus}.`,
      });
    }
    await Promise.all([bookingResource.reload(), attemptsResource.reload()]);
  }

  async function handleReportIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const description = issueDescription.trim();
    if (!description) {
      showToast({
        tone: "error",
        title: "Describe the issue",
        description: "Enter a description before submitting your report.",
      });
      return;
    }

    setPendingAction("issue");
    const result = await reportBookingIssue(bookingId, { description });
    setPendingAction(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Issue report could not be submitted",
        description: describeApiError(result),
      });
      return;
    }

    showToast({
      tone: "success",
      title: "Issue reported",
      description:
        "An Admin can now review this report. Booking and payment status were not changed.",
    });
    setIssueDescription("");
  }

  async function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPendingAction("review");
    const result = await submitReview(bookingId, {
      rating: Number(rating),
      ...(reviewText.trim() ? { text: reviewText.trim() } : {}),
    });
    setPendingAction(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Review could not be submitted", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Review submitted" });
    setReviewText("");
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
            Submitted {booking.createdAt.slice(0, 10)}
          </p>
        </div>
        <Link href="/dashboard/customer/bookings" className="btn-secondary w-fit">
          Back to bookings
        </Link>
      </div>

      {paymentReturn === "returned" && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            You returned from SSLCommerz. A redirect alone never marks a payment
            as paid; the backend validates the transaction with SSLCommerz before
            recording success.
          </p>
        </div>
      )}
      {paymentReturn === "failed" && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
          <p>The SSLCommerz payment was not completed. You can start a new attempt.</p>
        </div>
      )}
      {paymentReturn === "cancelled" && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
          <p>SSLCommerz checkout was cancelled. No payment was recorded.</p>
        </div>
      )}
      {paymentReturn === "review" && (
        <div className="status-note flex gap-3" role="status">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            The transaction requires provider risk review and has not been settled.
            Contact support if the status does not update.
          </p>
        </div>
      )}

      <section className="surface-card p-6 sm:p-7" aria-labelledby="booking-state-title">
        <h2 id="booking-state-title" className="font-serif text-2xl text-ink">
          Status and progress
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Booking status, event progress, and payment outcome are independent fields.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Booking status
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.bookingStatus} /></dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Event progress
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.eventProgress} /></dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Payment outcome
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.bookingPaymentOutcome} /></dd>
          </div>
        </dl>

        {booking.verifiedPayment && (
          <p className="mt-5 rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm text-ink-muted">
            Verified payment of{" "}
            <span className="font-semibold text-ink">
              {formatBdt(Number(booking.verifiedPayment.amount) || 0)}
            </span>{" "}
            recorded {booking.verifiedPayment.verifiedAt.slice(0, 10)}.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {booking.bookingStatus === "Pending" && (
            <ConfirmationDialog
              triggerLabel="Cancel request"
              title="Cancel this booking request?"
              description="Only Pending bookings can be cancelled. This action cannot be undone."
              confirmLabel="Confirm cancellation"
              busy={pendingAction === "cancel"}
              onConfirm={handleCancel}
            />
          )}
          {isEligibleForPayment && (
            <button
              type="button"
              className="btn-primary"
              disabled={pendingAction === "payment"}
              onClick={() => void handleInitiatePayment()}
            >
              {pendingAction === "payment" && <SpinnerIcon className="h-4 w-4 animate-spin" />}
              Start full payment
            </button>
          )}
        </div>
      </section>

      {((booking.bookingStatusHistory?.length ?? 0) > 0 ||
        (booking.eventProgressHistory?.length ?? 0) > 0) && (
        <section className="surface-card p-6 sm:p-7" aria-labelledby="booking-history-title">
          <h2 id="booking-history-title" className="font-serif text-2xl text-ink">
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

      {checkout && (
        <section className="surface-card p-6 sm:p-7" aria-labelledby="checkout-title">
          <h2 id="checkout-title" className="font-serif text-2xl text-ink">
            SSLCommerz checkout ready
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Attempt {checkout.internalTransactionId} · Amount {formatBdt(Number(checkout.amount) || 0)}{" "}
            {checkout.currency} · Session {checkout.paymentFlowDescriptor.providerSessionId}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {checkout.paymentFlowDescriptor.checkoutUrl && (
              <a
                href={checkout.paymentFlowDescriptor.checkoutUrl}
                className="btn-primary w-fit"
                rel="noopener noreferrer"
              >
                Continue to SSLCommerz
              </a>
            )}
            <button
              type="button"
              className="btn-secondary"
              disabled={pendingAction === "verify"}
              onClick={() => void handleVerifyPayment(checkout.attemptId)}
            >
              {pendingAction === "verify" && <SpinnerIcon className="h-4 w-4 animate-spin" />}
              Verify with backend
            </button>
          </div>
        </section>
      )}

      <section className="surface-card p-6 sm:p-7" aria-labelledby="booking-details-title">
        <h2 id="booking-details-title" className="font-serif text-2xl text-ink">
          Package, event, and pricing snapshot
        </h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          {booking.packageSnapshot.managerBusiness && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="field-label">Catering business</dt>
              <dd className="space-y-1 text-sm text-ink-muted">
                {Object.entries(booking.packageSnapshot.managerBusiness).map(([key, value]) => (
                  <p key={key}>
                    <span className="font-medium capitalize text-ink">
                      {key.replace(/([A-Z])/g, " $1")}:
                    </span>{" "}
                    {value}
                  </p>
                ))}
              </dd>
            </div>
          )}
        </dl>

        <h3 className="mt-7 font-serif text-xl text-ink">Booked menu</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {booking.packageSnapshot.menuItems.map((item) => (
            <li key={item.menuItemId} className="rounded-xl border border-line bg-paper/60 px-3 py-2 text-sm">
              <span className="font-semibold">{item.name}</span>
              <span className="ml-2 text-xs text-ink-muted">{item.foodCategory}</span>
              {item.price ? (
                <span className="ml-2 text-xs text-ink-muted">
                  Informational item price: {formatBdt(Number(item.price) || 0)}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="attempts-title">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="attempts-title" className="font-serif text-2xl text-ink">
            Payment attempts
          </h2>
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            View all payment history
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        {attemptsResource.loading ? (
          <DashboardLoading label="Loading payment attempts..." />
        ) : attemptsResource.error ? (
          <DashboardError message={attemptsResource.error} onRetry={() => void attemptsResource.reload()} />
        ) : (
          <DataTable
            caption="Payment attempts for this booking"
            getRowKey={(attempt) => attempt.id}
            rows={attempts}
            empty="No payment attempts have been created for this booking."
            columns={[
              {
                key: "transaction",
                header: "Internal transaction ID",
                render: (attempt) => <span className="font-mono text-xs">{attempt.internalTransactionId}</span>,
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
                render: (attempt) => `${formatBdt(Number(attempt.amount) || 0)} ${attempt.currency}`,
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
              {
                key: "verify",
                header: "Backend verification",
                render: (attempt) =>
                  attempt.attemptStatus === "Pending" && isCustomer ? (
                    <button
                      type="button"
                      className="font-semibold text-brand hover:underline"
                      disabled={pendingAction === "verify"}
                      onClick={() => void handleVerifyPayment(attempt.id)}
                    >
                      Verify with backend
                    </button>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      {attempt.verifiedAt ? `Verified ${attempt.verifiedAt.slice(0, 10)}` : "N/A"}
                    </span>
                  ),
              },
            ]}
          />
        )}
      </section>

      {booking.eventProgress === "Completed" && (
        <section className="surface-card p-6 sm:p-7" aria-labelledby="review-title">
          <h2 id="review-title" className="font-serif text-2xl text-ink">
            Leave a review
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            One review per completed booking. Payment is not required to review.
          </p>
          <form className="mt-5 max-w-lg space-y-4" noValidate onSubmit={handleReview}>
            <FormField id="review-rating" label="Rating (1 to 5)">
              <select
                id="review-rating"
                className="field-input"
                value={rating}
                disabled={pendingAction === "review"}
                onChange={(e) => setRating(e.target.value)}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>
                ))}
              </select>
            </FormField>
            <FormField id="review-text" label="Comment (optional)">
              <textarea
                id="review-text"
                rows={3}
                className="field-input"
                value={reviewText}
                disabled={pendingAction === "review"}
                onChange={(e) => setReviewText(e.target.value)}
              />
            </FormField>
            <button type="submit" className="btn-primary w-fit" disabled={pendingAction === "review"}>
              {pendingAction === "review" && <SpinnerIcon className="h-4 w-4 animate-spin" />}
              Submit review
            </button>
          </form>
        </section>
      )}

      <section className="surface-card p-6 sm:p-7" aria-labelledby="booking-issue-title">
        <h2 id="booking-issue-title" className="font-serif text-2xl text-ink">
          Report a booking issue
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Describe a problem with this booking for Admin review. Submitting a report does not
          cancel the booking, change its status, or alter payment records.
        </p>
        <form className="mt-5 max-w-2xl space-y-4" noValidate onSubmit={handleReportIssue}>
          <FormField
            id="booking-issue-description"
            label="What is the issue?"
            hint="Up to 2,000 characters. Do not include passwords or payment card details."
          >
            <textarea
              id="booking-issue-description"
              rows={5}
              maxLength={2000}
              className="field-input"
              value={issueDescription}
              disabled={pendingAction === "issue"}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Describe what happened and what needs review."
            />
          </FormField>
          <button
            type="submit"
            className="btn-primary w-fit"
            disabled={pendingAction === "issue" || issueDescription.trim().length === 0}
          >
            {pendingAction === "issue" && <SpinnerIcon className="h-4 w-4 animate-spin" />}
            Submit issue report
          </button>
        </form>
      </section>
    </div>
  );
}

export default function CustomerBookingDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading label="Loading booking..." />}>
      <BookingDetailLoader params={params} />
    </Suspense>
  );
}

async function BookingDetailLoader({ params }: { readonly params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetailContent bookingId={id} />;
}
