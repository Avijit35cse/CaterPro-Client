import assert from "node:assert/strict";
import test from "node:test";
import {
  PUBLIC_TESTIMONIAL_ATTRIBUTION,
  TESTIMONIAL_LOADING_STATE,
  getAdminReviewPublicationView,
  getTestimonialCardKey,
  resolveTestimonialSectionState,
  toSafeTestimonialDisplay,
} from "../src/lib/testimonial-presentation.ts";

const PUBLISHED_AT = "2026-12-30T12:00:00.000Z";

function publicItem(overrides = {}) {
  return {
    rating: 5,
    text: "Wonderful food and service.",
    attribution: "CaterPro Customer",
    publishedAt: PUBLISHED_AT,
    ...overrides,
  };
}

test("homepage testimonials expose loading, error, empty, and success states", () => {
  assert.deepEqual(resolveTestimonialSectionState(undefined), TESTIMONIAL_LOADING_STATE);
  assert.equal(resolveTestimonialSectionState(undefined).status, "loading");

  assert.deepEqual(
    resolveTestimonialSectionState({ ok: false, message: "Service unavailable" }),
    { status: "error", message: "Service unavailable" },
  );

  assert.deepEqual(resolveTestimonialSectionState({ ok: true, data: [] }), {
    status: "empty",
  });

  const success = resolveTestimonialSectionState({
    ok: true,
    data: [publicItem()],
  });
  assert.equal(success.status, "success");
  assert.equal(success.items.length, 1);
  assert.equal(success.items[0].rating, 5);
  assert.equal(success.items[0].text, "Wonderful food and service.");
  assert.equal(success.items[0].attribution, PUBLIC_TESTIMONIAL_ATTRIBUTION);
});

test("homepage display allowlist drops private fields and forces anonymous attribution", () => {
  const unsafeApiItem = {
    rating: 4,
    text: "Great vegetarian menu.",
    attribution: "Amina Rahman",
    publishedAt: PUBLISHED_AT,
    id: "internal-review-id",
    reviewId: "internal-review-id",
    customerId: "internal-customer-id",
    bookingId: "internal-booking-id",
    packageId: "internal-package-id",
    managerId: "internal-manager-id",
    email: "amina@example.test",
    phone: "+8801700000000",
    customerName: "Amina Rahman",
    profile: { imageUrl: "https://example.test/private.jpg" },
    packageName: "Private Package",
  };

  const item = toSafeTestimonialDisplay(unsafeApiItem);
  assert.deepEqual(item, {
    rating: 4,
    text: "Great vegetarian menu.",
    attribution: "CaterPro Customer",
    publishedAt: PUBLISHED_AT,
  });
  assert.deepEqual(Object.keys(item).sort(), ["attribution", "publishedAt", "rating", "text"]);

  const serialized = JSON.stringify(item);
  for (const forbidden of [
    "internal-",
    "customerId",
    "bookingId",
    "reviewId",
    "packageId",
    "managerId",
    "email",
    "phone",
    "Amina",
    "Private Package",
    "profile",
  ]) {
    assert.equal(serialized.includes(forbidden), false);
  }
});

test("homepage supports rating-only published reviews without inventing text", () => {
  const item = toSafeTestimonialDisplay(publicItem({ text: undefined, rating: 3 }));
  assert.deepEqual(item, {
    rating: 3,
    attribution: "CaterPro Customer",
    publishedAt: PUBLISHED_AT,
  });
  assert.equal("text" in item, false);
});

test("homepage card keys avoid internal database identifiers", () => {
  const item = toSafeTestimonialDisplay(
    publicItem({ id: "secret-id", reviewId: "secret-review", customerId: "secret-customer" }),
  );
  const first = getTestimonialCardKey(item, 0);
  const second = getTestimonialCardKey(item, 1);
  assert.notEqual(first, second);
  assert.equal(first.includes("secret-"), false);
  assert.equal(first.includes(PUBLISHED_AT), true);
});

test("admin publication view distinguishes published and unpublished actions", () => {
  const unpublished = getAdminReviewPublicationView({
    publication: { isPublished: false },
  });
  assert.equal(unpublished.statusLabel, "Unpublished");
  assert.equal(unpublished.action, "publish");
  assert.equal(unpublished.actionLabel, "Publish");
  assert.match(unpublished.confirmationDescription, /CaterPro Customer/);
  assert.equal("publishedAt" in unpublished, false);
  assert.equal("unpublishedAt" in unpublished, false);

  const published = getAdminReviewPublicationView({
    publication: {
      isPublished: true,
      publishedAt: PUBLISHED_AT,
    },
  });
  assert.equal(published.statusLabel, "Published");
  assert.equal(published.action, "unpublish");
  assert.equal(published.actionLabel, "Unpublish");
  assert.equal(published.publishedAt, PUBLISHED_AT);
  assert.equal("unpublishedAt" in published, false);

  const previouslyUnpublished = getAdminReviewPublicationView({
    publication: {
      isPublished: false,
      publishedAt: PUBLISHED_AT,
      unpublishedAt: "2026-12-31T00:00:00.000Z",
    },
  });
  assert.equal(previouslyUnpublished.unpublishedAt, "2026-12-31T00:00:00.000Z");
  assert.equal(previouslyUnpublished.action, "publish");
});
