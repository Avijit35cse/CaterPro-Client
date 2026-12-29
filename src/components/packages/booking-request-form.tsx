"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { createBooking } from "@/lib/customer-client";
import { describeApiError } from "@/lib/api-client";
import { formatCatalogPrice } from "@/lib/catalog-client";
import type { PackageAvailabilityStatus } from "@/lib/domain-types";

type BookingRequestFormProps = {
  readonly packageId: string;
  readonly pricePerPerson: string;
  readonly minimumGuestCount: number;
  readonly availabilityStatus: PackageAvailabilityStatus;
};

type FieldErrors = {
  eventType?: string;
  eventDate?: string;
  eventLocation?: string;
  guestCount?: string;
};

function localDateString(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function BookingRequestForm({
  packageId,
  pricePerPerson,
  minimumGuestCount,
  availabilityStatus,
}: BookingRequestFormProps) {
  const router = useRouter();
  const { user, role, isPending } = useAuth();
  const { showToast } = useToast();
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState(localDateString());
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(minimumGuestCount));
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const today = localDateString();
  const parsedGuests = Number(guestCount);
  const estimatedTotal =
    Number.isFinite(parsedGuests) && parsedGuests > 0
      ? (Number(pricePerPerson) || 0) * parsedGuests
      : 0;

  if (isPending) {
    return <p className="field-hint mt-5">Checking your session...</p>;
  }

  if (availabilityStatus !== "Available") {
    return (
      <p className="status-note mt-6 text-sm" role="status">
        This package is currently unavailable for new booking requests. Existing bookings and
        arranged events are not affected.
      </p>
    );
  }

  if (!user) {
    return (
      <div className="mt-6 space-y-3">
        <p className="text-sm text-ink-muted">
          Log in with a Customer account to request this package.
        </p>
        <Link
          href={`/login?next=${encodeURIComponent(`/packages/${packageId}`)}`}
          className="btn-primary w-full"
        >
          Log in to request a booking
        </Link>
      </div>
    );
  }

  if (role !== "Customer") {
    return (
      <p className="status-note mt-6 text-sm" role="status">
        Booking requests are submitted by Customer accounts. Your current role is{" "}
        {role ?? "unconfirmed"}.
      </p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!eventType.trim()) nextErrors.eventType = "Enter an event type.";
    if (!eventDate) {
      nextErrors.eventDate = "Choose an event date.";
    } else if (Number.isNaN(Date.parse(eventDate))) {
      nextErrors.eventDate = "Enter a valid event date.";
    } else if (eventDate < today) {
      nextErrors.eventDate = "Event date cannot be in the past.";
    }
    if (!eventLocation.trim()) nextErrors.eventLocation = "Enter an event location.";
    if (!Number.isInteger(parsedGuests) || parsedGuests < minimumGuestCount) {
      nextErrors.guestCount = `Enter at least ${minimumGuestCount} guests.`;
    } else if (parsedGuests > 100_000) {
      nextErrors.guestCount = "Enter no more than 100000 guests.";
    }

    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await createBooking({
        packageId,
        eventType: eventType.trim(),
        eventDate: `${eventDate}T00:00:00.000Z`,
        eventLocation: eventLocation.trim(),
        guestCount: parsedGuests,
        ...(specialRequirements.trim()
          ? { specialRequirements: specialRequirements.trim() }
          : {}),
      });

      if (!result.ok) {
        setFormError(describeApiError(result));
        return;
      }

      showToast({
        tone: "success",
        title: "Booking request submitted",
        description: `Reference ${result.data.bookingReference} is now Pending manager review.`,
      });
      router.push(`/dashboard/customer/bookings/${result.data.bookingId}`);
    } catch {
      setFormError("Unable to submit your booking request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-6 space-y-4 border-t border-line pt-5" noValidate onSubmit={handleSubmit}>
      <h3 className="font-serif text-xl text-ink">Request this package</h3>
      <p className="field-hint">
        The backend calculates the final total from this package&apos;s booking-time
        price snapshot. Submitting a request does not confirm the booking or charge you.
      </p>

      <FormField id="booking-event-type" label="Event type" error={errors.eventType}>
        <input
          id="booking-event-type"
          className={`field-input ${errors.eventType ? "input-error" : ""}`}
          value={eventType}
          disabled={submitting}
          placeholder="e.g. Wedding reception, Corporate dinner"
          onChange={(e) => {
            setEventType(e.target.value);
            setErrors((prev) => ({ ...prev, eventType: undefined }));
          }}
        />
      </FormField>

      <FormField id="booking-event-date" label="Event date" error={errors.eventDate}>
        <input
          id="booking-event-date"
          type="date"
          min={today}
          className={`field-input ${errors.eventDate ? "input-error" : ""}`}
          value={eventDate}
          disabled={submitting}
          onChange={(e) => {
            setEventDate(e.target.value);
            setErrors((prev) => ({ ...prev, eventDate: undefined }));
          }}
        />
      </FormField>

      <FormField id="booking-event-location" label="Event location" error={errors.eventLocation}>
        <input
          id="booking-event-location"
          className={`field-input ${errors.eventLocation ? "input-error" : ""}`}
          value={eventLocation}
          disabled={submitting}
          placeholder="Venue and city"
          onChange={(e) => {
            setEventLocation(e.target.value);
            setErrors((prev) => ({ ...prev, eventLocation: undefined }));
          }}
        />
      </FormField>

      <FormField
        id="booking-guest-count"
        label="Guest count"
        hint={`Minimum ${minimumGuestCount} guests`}
        error={errors.guestCount}
      >
        <input
          id="booking-guest-count"
          type="number"
          min={minimumGuestCount}
          className={`field-input ${errors.guestCount ? "input-error" : ""}`}
          value={guestCount}
          disabled={submitting}
          onChange={(e) => {
            setGuestCount(e.target.value);
            setErrors((prev) => ({ ...prev, guestCount: undefined }));
          }}
        />
      </FormField>

      <FormField id="booking-requirements" label="Special requirements (optional)">
        <textarea
          id="booking-requirements"
          rows={3}
          className="field-input"
          value={specialRequirements}
          disabled={submitting}
          placeholder="Dietary notes, serving style, or other details"
          onChange={(e) => setSpecialRequirements(e.target.value)}
        />
      </FormField>

      <div className="flex items-center justify-between rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm">
        <span className="text-ink-muted">Estimated total (preview)</span>
        <span className="font-semibold text-ink">{formatCatalogPrice(String(estimatedTotal))}</span>
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting && <SpinnerIcon className="h-4 w-4 animate-spin" />}
        {submitting ? "Submitting request..." : "Submit booking request"}
      </button>

      {formError && (
        <div className="status-note flex gap-3" role="alert">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#DE6F6F]" />
          <p>{formError}</p>
        </div>
      )}
    </form>
  );
}
