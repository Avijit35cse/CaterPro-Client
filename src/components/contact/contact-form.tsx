"use client";

import { useState, type FormEvent } from "react";
import { FormField } from "@/components/ui/form-field";
import { SpinnerIcon } from "@/components/ui/icons";
import { describeApiError, postApi } from "@/lib/api-client";
import {
  normalizeContactFormValues,
  validateContactForm,
  type ContactFormErrors,
} from "@/lib/contact-form-validation";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateContactForm({ name, email, subject, message });

    setFieldErrors(errors);
    setErrorMessage(null);
    setSuccess(false);
    if (Object.keys(errors).length > 0) return;

    const normalized = normalizeContactFormValues({ name, email, subject, message });
    setSubmitting(true);
    const result = await postApi<{ readonly received: boolean; readonly submittedAt: string }>(
      "/api/v1/contact-messages",
      normalized,
      { authenticated: false },
    );
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(describeApiError(result));
      return;
    }

    setSuccess(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <form className="mt-7 space-y-4" noValidate onSubmit={handleSubmit}>
      <div>
        <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
          Send a message
        </p>
        <p className="mt-1.5 text-sm leading-7 text-[#675A4A]">
          Send a question to the CaterPro team. Your message is saved for review and is not
          sent as an email from this page.
        </p>
      </div>

      {success ? (
        <div className="status-note" role="status">
          <strong>Your message has been saved.</strong> The CaterPro team can review it.
        </div>
      ) : null}

      {errorMessage ? (
        <div className="status-note border-[#DE6F6F]/50" role="alert">
          {errorMessage}
        </div>
      ) : null}

      <FormField id="contact-name" label="Name" error={fieldErrors.name}>
        <input
          id="contact-name"
          className="field-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          maxLength={120}
          required
          disabled={submitting}
        />
      </FormField>

      <FormField id="contact-email" label="Email" error={fieldErrors.email}>
        <input
          id="contact-email"
          type="email"
          className="field-input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          maxLength={254}
          required
          disabled={submitting}
        />
      </FormField>

      <FormField id="contact-subject" label="Subject" error={fieldErrors.subject}>
        <input
          id="contact-subject"
          className="field-input"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          maxLength={160}
          required
          disabled={submitting}
        />
      </FormField>

      <FormField id="contact-message" label="Message" error={fieldErrors.message}>
        <textarea
          id="contact-message"
          rows={5}
          className="field-input"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={4000}
          required
          disabled={submitting}
        />
      </FormField>

      <p className="field-hint">
        Please do not include passwords, payment credentials, or other sensitive financial
        details.
      </p>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? <SpinnerIcon className="h-4 w-4 animate-spin" /> : null}
        {submitting ? "Saving message..." : "Send message"}
      </button>
    </form>
  );
}
