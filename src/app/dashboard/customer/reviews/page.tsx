"use client";

import type { Metadata } from "next";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import { getCustomerBookings, submitReview } from "@/lib/customer-client";
import type { BookingDto, ReviewDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "Submit reviews for completed bookings.",
};

type SubmittedReview = ReviewDto & {
  readonly packageName: string;
};

export default function CustomerReviewsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isCustomer = role === "Customer";
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [rating, setRating] = useState("5");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<readonly SubmittedReview[]>([]);

  const resource = useApiResource<BookingDto[]>(
    () => getCustomerBookings({ limit: 100 }),
    [],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;

  const completedBookings = (resource.data ?? []).filter(
    (booking) => booking.eventProgress === "Completed",
  );
  const reviewedBookingIds = new Set(submitted.map((review) => review.bookingId));
  const eligibleBookings = completedBookings.filter(
    (booking) => !reviewedBookingIds.has(booking.id),
  );
  const activeBookingId = selectedBookingId || eligibleBookings[0]?.id || "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeBookingId) return;
    setBusy(true);
    setFormError(null);
    const result = await submitReview(activeBookingId, {
      rating: Number(rating),
      ...(text.trim() ? { text: text.trim() } : {}),
    });
    setBusy(false);
    if (!result.ok) {
      const message = describeApiError(result);
      setFormError(message);
      showToast({ tone: "error", title: "Review could not be submitted", description: message });
      return;
    }
    const booking = completedBookings.find((item) => item.id === activeBookingId);
    setSubmitted((current) => [
      ...current,
      {
        ...result.data,
        bookingId: activeBookingId,
        packageName: booking?.packageSnapshot.packageName ?? activeBookingId,
      },
    ]);
    setSelectedBookingId("");
    setText("");
    showToast({ tone: "success", title: "Review saved" });
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My reviews"
        title="Reviews for completed service."
        description="One rating-based review (1 to 5 stars, optional text) per own booking with Event Progress = Completed. Payment is not required."
      />

      {resource.loading ? (
        <DashboardLoading label="Loading your completed bookings..." />
      ) : resource.error ? (
        <DashboardError message={resource.error} onRetry={() => void resource.reload()} />
      ) : (
        <section className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-start">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-ink">Submit a review</h2>
            {completedBookings.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                You have no completed bookings yet. Reviews become available once a manager
                marks an event&apos;s progress as Completed.
              </p>
            ) : eligibleBookings.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                All of your completed bookings have a submitted review in this session.
                Duplicate submissions are rejected by the backend with HTTP 409.
              </p>
            ) : (
              <form className="mt-6 space-y-5" noValidate onSubmit={handleSubmit}>
                <FormField id="review-booking" label="Completed booking">
                  <select
                    id="review-booking"
                    className="field-input"
                    value={activeBookingId}
                    disabled={busy}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                  >
                    {eligibleBookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        {booking.packageSnapshot.packageName} ({booking.bookingReference})
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField id="review-rating" label="Rating (1 to 5)">
                  <select
                    id="review-rating"
                    className="field-input"
                    value={rating}
                    disabled={busy}
                    onChange={(e) => setRating(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>
                        {value} star{value === 1 ? "" : "s"}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField id="review-text" label="Written review (optional)">
                  <textarea
                    id="review-text"
                    rows={4}
                    className="field-input"
                    value={text}
                    disabled={busy}
                    onChange={(e) => setText(e.target.value)}
                  />
                </FormField>

                <button type="submit" className="btn-primary w-fit" disabled={busy}>
                  {busy && <SpinnerIcon className="h-4 w-4 animate-spin" />}
                  {busy ? "Submitting..." : "Submit review"}
                </button>

                {formError && (
                  <div className="status-note flex gap-3" role="alert">
                    <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#a33f34]" />
                    <p>{formError}</p>
                  </div>
                )}
              </form>
            )}
          </div>

          <aside className="space-y-6">
            <section className="surface-card p-6">
              <h2 className="font-serif text-xl text-ink">Reviews submitted this session</h2>
              {submitted.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">No review submitted in this view yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {submitted.map((review) => (
                    <li key={review.id} className="rounded-xl border border-line bg-paper/60 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold">{review.packageName}</p>
                        <StatusBadge label={`${review.rating} / 5 stars`} tone="info" />
                      </div>
                      {review.text && <p className="mt-2 text-sm text-ink-muted">{review.text}</p>}
                    </li>
                  ))}
                </ul>
              )}
              <p className="field-hint mt-4">
                The documented MVP contract defines review submission only, with no review-listing
                endpoint. Reviews are stored in MongoDB; submitting a second review for the same
                booking returns 409. A review does not automatically become a public testimonial.
              </p>
              <Link
                href="/dashboard/customer/bookings"
                className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline"
              >
                View booking details
              </Link>
            </section>
          </aside>
        </section>
      )}
    </div>
  );
}
