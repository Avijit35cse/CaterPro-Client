"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { ArrowRightIcon, SpinnerIcon } from "@/components/ui/icons";
import { getDashboardHrefForRole } from "@/lib/auth-client";

export function UnauthorizedActions() {
  const { user, role, isPending, isProfileLoading, profileError, refreshProfile } =
    useAuth();

  const isCheckingAccount = isPending || (user !== null && isProfileLoading);
  const dashboardHref = role ? getDashboardHrefForRole(role) : null;

  return (
    <div className="mt-8 space-y-5">
      {isCheckingAccount ? (
        <div className="flex items-center gap-3" role="status">
          <SpinnerIcon className="h-5 w-5 animate-spin text-brand" />
          <p className="text-sm text-[#675A4A]">Checking your account...</p>
        </div>
      ) : dashboardHref ? (
        <p className="rounded-[0.75rem] border border-[#DBD4C2] bg-[#F8F1E5] px-4 py-3 text-sm leading-7 text-[#675A4A]">
          You are signed in as <strong className="text-[#442E13]">{role}</strong>.
        </p>
      ) : user && !role ? (
        <div
          className="rounded-[0.75rem] border border-[#DE6F6F] bg-[#FBE7E7] px-4 py-3"
          role="alert"
        >
          <p className="text-sm leading-7 text-[#675A4A]">
            {profileError ??
              "Your account role could not be confirmed. Please check again before opening a dashboard."}
          </p>
          <button
            type="button"
            disabled={isProfileLoading}
            onClick={() => void refreshProfile()}
            className="btn-secondary mt-3 w-fit"
          >
            {isProfileLoading ? "Checking..." : "Check again"}
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {dashboardHref ? (
          <Link href={dashboardHref} className="btn-primary w-fit">
            Go to your dashboard
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        ) : !user && !isPending ? (
          <Link href="/login" className="btn-primary w-fit">
            Log in
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        ) : null}
        <Link href="/" className="btn-secondary w-fit">
          Return home
        </Link>
        <Link href="/packages" className="btn-secondary w-fit">
          Browse packages
        </Link>
      </div>
    </div>
  );
}
