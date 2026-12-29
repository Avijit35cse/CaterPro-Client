import type { AdminReviewDto, PublicTestimonialDto } from "./domain-types";

export const PUBLIC_TESTIMONIAL_ATTRIBUTION = "CaterPro Customer" as const;
export const TESTIMONIAL_LOADING_STATE = { status: "loading" } as const;

export type TestimonialDisplayItem = {
  readonly rating: number;
  readonly text?: string;
  readonly attribution: typeof PUBLIC_TESTIMONIAL_ATTRIBUTION;
  readonly publishedAt: string;
};

export type TestimonialApiResult =
  | {
      readonly ok: true;
      readonly data: readonly (PublicTestimonialDto & Record<string, unknown>)[];
    }
  | { readonly ok: false; readonly message: string };

export type TestimonialSectionState =
  | typeof TESTIMONIAL_LOADING_STATE
  | { readonly status: "empty" }
  | { readonly status: "error"; readonly message: string }
  | { readonly status: "success"; readonly items: readonly TestimonialDisplayItem[] };

/**
 * Explicit client allowlist for homepage rendering. Unknown/private API fields
 * are discarded and attribution is always anonymous.
 */
export function toSafeTestimonialDisplay(
  item: PublicTestimonialDto & Record<string, unknown>,
): TestimonialDisplayItem {
  return {
    rating: item.rating,
    ...(item.text ? { text: item.text } : {}),
    attribution: PUBLIC_TESTIMONIAL_ATTRIBUTION,
    publishedAt: item.publishedAt,
  };
}

export function resolveTestimonialSectionState(
  result?: TestimonialApiResult | null,
): TestimonialSectionState {
  if (!result) return TESTIMONIAL_LOADING_STATE;
  if (!result.ok) return { status: "error", message: result.message };

  const items = result.data.map(toSafeTestimonialDisplay);
  return items.length === 0 ? { status: "empty" } : { status: "success", items };
}

/** Stable display key without relying on any internal database identifier. */
export function getTestimonialCardKey(item: TestimonialDisplayItem, index: number): string {
  return `${item.publishedAt}-${item.rating}-${index}`;
}

export type AdminReviewPublicationView = {
  readonly statusLabel: "Published" | "Unpublished";
  readonly action: "publish" | "unpublish";
  readonly actionLabel: "Publish" | "Unpublish";
  readonly confirmationTitle: string;
  readonly confirmationDescription: string;
  readonly publishedAt?: string;
  readonly unpublishedAt?: string;
};

export function getAdminReviewPublicationView(
  review: Pick<AdminReviewDto, "publication">,
): AdminReviewPublicationView {
  const { publication } = review;
  const timestamps = {
    ...(publication.publishedAt ? { publishedAt: publication.publishedAt } : {}),
    ...(publication.unpublishedAt ? { unpublishedAt: publication.unpublishedAt } : {}),
  };

  if (publication.isPublished) {
    return {
      statusLabel: "Published",
      action: "unpublish",
      actionLabel: "Unpublish",
      confirmationTitle: "Unpublish this testimonial?",
      confirmationDescription:
        "It will no longer appear on the public homepage. The original customer review is preserved, along with all booking and payment records.",
      ...timestamps,
    };
  }

  return {
    statusLabel: "Unpublished",
    action: "publish",
    actionLabel: "Publish",
    confirmationTitle: "Publish this review as a testimonial?",
    confirmationDescription:
      "It will appear publicly as CaterPro Customer with its rating and text. No customer name, contact detail, or internal identifier is published.",
    ...timestamps,
  };
}
