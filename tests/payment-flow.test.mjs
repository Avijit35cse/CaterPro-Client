import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  getSafeStripeCheckoutUrl,
  resolvePaymentReturnNotice,
} from "../src/lib/payment-flow.ts";

function sourceFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...sourceFiles(path));
    } else if (/\.(?:ts|tsx|js|mjs)$/.test(entry)) {
      files.push(path);
    }
  }
  return files;
}

test("Stripe return URL alone never produces a Paid success state", () => {
  for (const queryValue of ["returned", "cancelled", "failed"]) {
    const notice = resolvePaymentReturnNotice(queryValue, "Awaiting Payment");
    assert.ok(notice);
    assert.equal(notice.tone, "info");
    assert.equal(/verified by backend/i.test(notice.title), false);
  }

  const returned = resolvePaymentReturnNotice("returned", "Awaiting Payment");
  assert.match(returned?.message ?? "", /signed webhook/i);
  assert.match(returned?.message ?? "", /refreshes payment state/i);

  const cancelled = resolvePaymentReturnNotice("cancelled", "Awaiting Payment");
  assert.match(cancelled?.message ?? "", /No payment is marked paid/i);
});

test("backend Paid outcome is the only source of the success notice", () => {
  for (const queryValue of ["returned", "cancelled", "failed"]) {
    const notice = resolvePaymentReturnNotice(queryValue, "Paid");
    assert.ok(notice);
    assert.equal(notice.tone, "success");
    assert.match(notice.title, /verified by backend/i);
  }

  assert.equal(resolvePaymentReturnNotice(null, "Paid"), null);
  assert.equal(resolvePaymentReturnNotice("unknown", "Awaiting Payment"), null);
});

test("only HTTPS Stripe-hosted Checkout URLs are accepted for redirect", () => {
  assert.equal(
    getSafeStripeCheckoutUrl(
      "https://checkout.stripe.com/c/pay/cs_test_123?session=abc",
    ),
    "https://checkout.stripe.com/c/pay/cs_test_123?session=abc",
  );
  assert.equal(
    getSafeStripeCheckoutUrl("https://billing.stripe.com/session/test"),
    "https://billing.stripe.com/session/test",
  );

  for (const invalid of [
    "http://checkout.stripe.com/c/pay/cs_test_123",
    "https://checkout.stripe.com.evil.test/c/pay/cs_test_123",
    "https://evil.test/c/pay/cs_test_123",
    "https://user:pass@checkout.stripe.com/c/pay/cs_test_123",
    "javascript:alert(1)",
    "",
    null,
    undefined,
  ]) {
    assert.equal(getSafeStripeCheckoutUrl(invalid), null);
  }
});

test("Client source does not expose Stripe server secrets", () => {
  const files = sourceFiles("src");
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const forbidden of [
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "sk_test_",
      "sk_live_",
      "whsec_",
    ]) {
      assert.equal(
        content.includes(forbidden),
        false,
        `${file} must not reference ${forbidden}`,
      );
    }
  }
});
