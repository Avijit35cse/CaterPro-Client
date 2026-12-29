"use client";

import { useState } from "react";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
import { getSafeAuthNextPath } from "@/lib/auth-redirect";

type GoogleAuthButtonProps = {
  readonly disabled?: boolean;
};

function getGoogleCallbackUrl(): string {
  // The active browser origin is the configured client origin in every environment.
  const callbackUrl = new URL("/login", window.location.origin);
  const next = getSafeAuthNextPath(window.location.search);
  if (next) {
    callbackUrl.searchParams.set("next", next);
  }
  return callbackUrl.toString();
}

export function GoogleAuthButton({ disabled = false }: GoogleAuthButtonProps) {
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    if (isStarting || disabled) return;

    setIsStarting(true);
    setError(null);

    try {
      const { error: signInError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: getGoogleCallbackUrl(),
      });

      if (signInError) {
        setError(
          signInError.message ??
            "Unable to start Google sign-in. Please try again.",
        );
      }
    } catch {
      setError(
        "Unable to reach the authentication service. Please try again.",
      );
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="btn-secondary w-full justify-center"
        disabled={disabled || isStarting}
        aria-busy={isStarting}
        onClick={() => void handleGoogleSignIn()}
      >
        {isStarting ? (
          <SpinnerIcon className="h-4 w-4 animate-spin" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.7 0 4.96-.9 6.62-2.37l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.75-5.59-4.1H3.06v2.62A10 10 0 0 0 12 22Z"
            />
            <path
              fill="#FBBC05"
              d="M6.41 13.95A6 6 0 0 1 6.1 12c0-.68.11-1.34.31-1.95V7.43H3.06A10 10 0 0 0 2 12c0 1.61.39 3.13 1.06 4.57l3.35-2.62Z"
            />
            <path
              fill="#EA4335"
              d="M12 6.05c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.94 5.43l3.35 2.62C7.2 7.8 9.4 6.05 12 6.05Z"
            />
          </svg>
        )}
        {isStarting ? "Connecting to Google…" : "Continue with Google"}
      </button>

      {error && (
        <div className="status-note mt-3 flex gap-3" role="alert">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#a33f34]" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
