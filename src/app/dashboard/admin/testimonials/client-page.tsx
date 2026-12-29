"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useToast } from "@/components/ui/toast-provider";
import {
  getAdminReviews,
  publishAdminReview,
  unpublishAdminReview,
} from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { AdminReviewDto } from "@/lib/domain-types";
import { getAdminReviewPublicationView } from "@/lib/testimonial-presentation";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 20;

function formatDate(value: string | undefined): string | null {
  return value ? value.slice(0, 10) : null;
}

function Stars({ rating }: { readonly rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 text-sm leading-none"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          aria-hidden="true"
          className={star <= rating ? "text-[#DE6F6F]" : "text-[#DBD4C2]"}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function AdminTestimonialsClientPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reviews = useApiResource<AdminReviewDto[]>(
    () => getAdminReviews({ page, limit: PAGE_SIZE }),
    [page],
    isAdmin,
  );

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

  const rows = reviews.data ?? [];
  const pagination = reviews.meta?.pagination ?? null;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const total = pagination?.total ?? rows.length;

  async function handlePublication(
    review: AdminReviewDto,
    action: "publish" | "unpublish",
  ): Promise<void> {
    setBusyId(review.id);
    const result =
      action === "publish"
        ? await publishAdminReview(review.id)
        : await unpublishAdminReview(review.id);

    if (!result.ok) {
      setBusyId(null);
      showToast({
        tone: "error",
        title: action === "publish" ? "Publication failed" : "Unpublish failed",
        description: describeApiError(result),
      });
      return;
    }

    showToast({
      tone: "success",
      title: action === "publish" ? "Testimonial published" : "Testimonial unpublished",
      description:
        action === "publish"
          ? "The review is now publicly visible as CaterPro Customer."
          : "The testimonial was removed from public results; the original review is preserved.",
    });
    await reviews.reload();
    setBusyId(null);
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Review moderation"
        title="Testimonials."
        description="Only reviews explicitly published by an Admin appear on the public homepage. Public attribution is anonymous as CaterPro Customer; customer names, contact details, and internal identifiers are never published."
      />

      <section aria-labelledby="admin-reviews-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="admin-reviews-title" className="font-serif text-2xl text-ink">
              Customer reviews ({total})
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Reviews are private by default. Publishing creates an explicit publication record;
              unpublishing preserves the original review and all booking/payment records.
            </p>
          </div>
          <span className="w-fit rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-muted">
            {reviews.loading ? "Loading..." : `${rows.filter((r) => r.publication.isPublished).length} published on this page`}
          </span>
        </div>

        {reviews.loading ? (
          <DashboardLoading label="Loading reviews for moderation..." />
        ) : reviews.error ? (
          <DashboardError message={reviews.error} onRetry={() => void reviews.reload()} />
        ) : (
          <DataTable
            caption="Customer reviews available for testimonial publication"
            getRowKey={(review) => review.id}
            rows={rows}
            empty="No customer reviews have been submitted yet."
            columns={[
              {
                key: "review",
                header: "Review",
                render: (review) => (
                  <div className="min-w-0">
                    <Stars rating={review.rating} />
                    {review.text ? (
                      <p className="mt-2 max-w-md whitespace-pre-wrap break-words text-sm leading-6 text-ink">
                        {review.text}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm italic text-ink-muted">No written text</p>
                    )}
                    <p className="mt-2 text-xs text-ink-muted">
                      Submitted {formatDate(review.createdAt) ?? "date not available"}
                    </p>
                  </div>
                ),
              },
              {
                key: "booking",
                header: "Booking context",
                render: (review) => (
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-ink">
                      {review.bookingReference ?? "Reference unavailable"}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {review.packageName ?? "Package unavailable"}
                    </p>
                  </div>
                ),
              },
              {
                key: "publication",
                header: "Publication",
                render: (review) => {
                  const view = getAdminReviewPublicationView(review);
                  return (
                    <div className="space-y-1.5">
                      <StatusBadge label={view.statusLabel} />
                      {view.publishedAt ? (
                        <p className="text-xs text-ink-muted">
                          Published {formatDate(view.publishedAt)}
                        </p>
                      ) : null}
                      {view.unpublishedAt ? (
                        <p className="text-xs text-ink-muted">
                          Unpublished {formatDate(view.unpublishedAt)}
                        </p>
                      ) : null}
                    </div>
                  );
                },
              },
              {
                key: "actions",
                header: "Action",
                render: (review) => {
                  const view = getAdminReviewPublicationView(review);
                  return (
                    <ConfirmationDialog
                      triggerLabel={view.actionLabel}
                      title={view.confirmationTitle}
                      description={view.confirmationDescription}
                      confirmLabel={`Confirm ${view.actionLabel.toLowerCase()}`}
                      busy={busyId === review.id}
                      onConfirm={() => handlePublication(review, view.action)}
                    />
                  );
                },
              },
            ]}
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {reviews.loading
              ? "Loading reviews..."
              : `Showing ${rows.length} of ${total} ${total === 1 ? "review" : "reviews"}.`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink-muted">
              {totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : "Page 1 of 1"}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={reviews.loading || currentPage <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => current + 1)}
              disabled={reviews.loading || currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>

        <p className="field-hint">
          Public testimonials include only the rating, review text (when provided), the anonymous
          attribution CaterPro Customer, and the publication date. No customer, booking, package,
          or internal database identifiers are returned publicly.
        </p>
      </section>
    </div>
  );
}
