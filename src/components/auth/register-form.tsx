"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { EyeIcon, EyeOffIcon, InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { authClient, getDashboardHrefForRole } from "@/lib/auth-client";

type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

function getSafeNextPath(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export function RegisterForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, role, isPending, isProfileLoading, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && !isProfileLoading && user && role) {
      router.replace(getSafeNextPath() ?? getDashboardHrefForRole(role));
    }
  }, [isPending, isProfileLoading, user, role, router]);

  function clearError(field: keyof RegisterErrors) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: RegisterErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Enter your name.";
    }

    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter a password.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (password.length > MAX_PASSWORD_LENGTH) {
      nextErrors.password = `Use at most ${MAX_PASSWORD_LENGTH} characters.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      // Only permitted account fields are sent. The backend assigns the
      // default Customer role; no role value is accepted from the client.
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setFormError(
          error.message ?? "Unable to create your account. Please try again.",
        );
        return;
      }

      const profile = await refreshProfile();
      if (!profile) {
        setFormError(
          "Your account was created, but your session could not be confirmed. Please log in.",
        );
        return;
      }

      showToast({
        tone: "success",
        title: "Account created",
        description: "Your CaterPro account is ready.",
      });
      router.replace(getSafeNextPath() ?? getDashboardHrefForRole(profile.role));
      router.refresh();
    } catch {
      setFormError(
        "Unable to reach the authentication service. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <GoogleAuthButton disabled={submitting} />
      <div className="my-5 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium text-ink-muted">or register with email</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        <FormField id="register-name" label="Name" error={errors.name}>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            disabled={submitting}
            className={`field-input ${errors.name ? "input-error" : ""}`}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "register-name-error" : undefined}
          />
        </FormField>

        <FormField id="register-email" label="Email address" error={errors.email}>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            disabled={submitting}
            className={`field-input ${errors.email ? "input-error" : ""}`}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
          />
        </FormField>

        <FormField
          id="register-password"
          label="Password"
          hint={`Use ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.`}
          error={errors.password}
        >
          <div className="relative">
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              disabled={submitting}
              className={`field-input pr-12 ${errors.password ? "input-error" : ""}`}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={[
                errors.password ? "register-password-error" : null,
                "register-password-hint",
              ]
                .filter(Boolean)
                .join(" ")}
            />
            <button
              type="button"
              disabled={submitting}
              className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOffIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </FormField>

        <FormField
          id="register-confirm-password"
          label="Confirm password"
          error={errors.confirmPassword}
        >
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            disabled={submitting}
            className={`field-input ${errors.confirmPassword ? "input-error" : ""}`}
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              clearError("confirmPassword");
            }}
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={
              errors.confirmPassword ? "register-confirm-password-error" : undefined
            }
          />
        </FormField>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting && <SpinnerIcon className="h-4 w-4 animate-spin" />}
          {submitting ? "Creating account…" : "Register"}
        </button>

        {submitting && (
          <p className="text-center text-xs text-ink-muted" role="status">
            Creating your Customer account…
          </p>
        )}

        {formError && (
          <div className="status-note flex gap-3" role="alert">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#a33f34]" />
            <p>{formError}</p>
          </div>
        )}
      </form>
    </>
  );
}
