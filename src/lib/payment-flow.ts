export type PaymentReturnNotice = {
  readonly tone: "info" | "success";
  readonly title: string;
  readonly message: string;
};

/**
 * Accepts only an HTTPS Stripe-hosted Checkout URL from the Server response.
 * This is defense in depth; the Server still creates and validates the session.
 */
export function getSafeStripeCheckoutUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }

  const isStripeHost =
    parsed.hostname === "checkout.stripe.com" ||
    parsed.hostname.endsWith(".stripe.com");

  if (
    parsed.protocol !== "https:" ||
    !isStripeHost ||
    parsed.username ||
    parsed.password
  ) {
    return null;
  }

  return parsed.toString();
}

/**
 * Chooses payment-return copy from the backend booking outcome, never from the
 * query string alone. A return/cancel URL never marks a payment as Paid.
 */
export function resolvePaymentReturnNotice(
  paymentReturn: string | null | undefined,
  bookingPaymentOutcome: string | null | undefined,
): PaymentReturnNotice | null {
  if (
    paymentReturn !== "returned" &&
    paymentReturn !== "cancelled" &&
    paymentReturn !== "failed"
  ) {
    return null;
  }

  if (bookingPaymentOutcome === "Paid") {
    return {
      tone: "success",
      title: "Payment verified by backend",
      message:
        "The backend has verified and recorded the full Stripe payment for this booking.",
    };
  }

  if (paymentReturn === "returned") {
    return {
      tone: "info",
      title: "Payment pending confirmation",
      message:
        "You returned from Stripe Checkout. The backend is waiting for Stripe's signed webhook to confirm payment; this page refreshes payment state automatically while confirmation is pending.",
    };
  }

  if (paymentReturn === "cancelled") {
    return {
      tone: "info",
      title: "Stripe Checkout was cancelled",
      message:
        "No payment is marked paid based on the return URL. You can start a new payment attempt if the booking is still awaiting payment.",
    };
  }

  return {
    tone: "info",
    title: "Payment was not completed",
    message:
      "Stripe did not confirm this payment return. Payment status is updated only after backend Stripe webhook verification.",
  };
}
