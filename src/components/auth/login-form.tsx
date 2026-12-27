"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { EyeIcon, EyeOffIcon, InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { authClient, getDashboardHrefForRole } from "@/lib/auth-client";

type LoginErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeNextPath(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, role, isPending, isProfileLoading, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && !isProfileLoading && user && role) {
      router.replace(getSafeNextPath() ?? getDashboardHrefForRole(role));
    }
  }, [isPending, isProfileLoading, user, role, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: LoginErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        setFormError(
          error.message ?? "Invalid email or password. Please try again.",
        );
        return;
      }

      const profile = await refreshProfile();
      if (!profile) {
        setFormError(
          "Login succeeded, but your account profile could not be loaded. Please try again.",
        );
        return;
      }

      showToast({
        tone: "success",
        title: "Logged in",
        description: "Welcome back to CaterPro.",
      });
      const destination =
        getSafeNextPath() ?? getDashboardHrefForRole(profile.role);
      router.replace(destination);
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
        <span className="text-xs font-medium text-ink-muted">or continue with email</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <form className="space-y-5" noValidate onSubmit={handleSubmit}>
        <FormField id="login-email" label="Email address" error={errors.email}>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            disabled={submitting}
            className={`field-input ${errors.email ? "input-error" : ""}`}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              setFormError(null);
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
          />
        </FormField>

        <FormField id="login-password" label="Password" error={errors.password}>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              disabled={submitting}
              className={`field-input pr-12 ${errors.password ? "input-error" : ""}`}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                setFormError(null);
              }}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "login-password-error" : undefined}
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

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting && <SpinnerIcon className="h-4 w-4 animate-spin" />}
          {submitting ? "Logging in…" : "Log in"}
        </button>

        {submitting && (
          <p className="text-center text-xs text-ink-muted" role="status">
            Verifying your credentials…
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
