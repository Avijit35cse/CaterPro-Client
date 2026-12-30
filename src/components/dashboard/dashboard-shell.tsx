"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { SpinnerIcon } from "@/components/ui/icons";
import { type AuthRole } from "@/lib/auth-client";
import { getDashboardBreadcrumbs, type DashboardRole, DASHBOARD_NAV } from "@/lib/dashboard-nav";
import { UNAUTHORIZED_PATH } from "@/lib/dashboard-routes";
import { DashboardBreadcrumbs } from "./dashboard-breadcrumbs";
import { DashboardHeader } from "./dashboard-header";
import { DashboardMobileNav } from "./dashboard-mobile-nav";
import { DashboardSidebar } from "./dashboard-sidebar";

type DashboardShellProps = {
  role: DashboardRole;
  children: ReactNode;
};

const EXPECTED_ROLE: Record<DashboardRole, AuthRole> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Admin",
};

export function DashboardShell({ role, children }: DashboardShellProps) {
  const config = DASHBOARD_NAV[role];
  const pathname = usePathname();
  const router = useRouter();
  const { user, role: authRole, isPending, isProfileLoading, profileError, refreshProfile } =
    useAuth();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setRestoreFocus(false);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open && restoreFocus) buttonRef.current?.focus();
  }, [open, restoreFocus]);

  const handleMobileClose = useCallback((returnFocus: boolean) => {
    setRestoreFocus(returnFocus);
    setOpen(false);
  }, []);

  const handleToggle = useCallback(() => {
    setRestoreFocus(false);
    setOpen((value) => !value);
  }, []);

  const expectedRole = EXPECTED_ROLE[role];
  const isUnauthenticated = !isPending && !user;
  const isWrongRole = user !== null && authRole !== null && authRole !== expectedRole;

  useEffect(() => {
    if (isPending) return;
    if (isUnauthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (isWrongRole && authRole) {
      router.replace(UNAUTHORIZED_PATH);
    }
  }, [isPending, isUnauthenticated, isWrongRole, authRole, pathname, router]);

  if (isPending || isUnauthenticated || isWrongRole || (!authRole && isProfileLoading)) {
    return (
      <main id="main-content" className="dashboard-app container-shell min-h-screen py-16">
        <div className="surface-card mx-auto max-w-lg p-8 text-center">
          <SpinnerIcon className="mx-auto h-6 w-6 animate-spin text-brand" />
          <p className="mt-3 text-sm text-ink-muted" role="status">
            {isWrongRole
              ? "You do not have access to this workspace. Redirecting…"
              : isUnauthenticated
                ? "Redirecting to log in…"
                : "Checking your session…"}
          </p>
        </div>
      </main>
    );
  }

  if (!authRole) {
    return (
      <main id="main-content" className="dashboard-app container-shell min-h-screen py-16">
        <div className="surface-card mx-auto max-w-lg p-8">
          <h1 className="font-serif text-2xl text-ink">Account access</h1>
          <p className="mt-3 text-sm leading-7 text-ink-muted" role="alert">
            {profileError ??
              "Your role could not be confirmed. Please try again before opening this workspace."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={isProfileLoading}
              onClick={() => void refreshProfile()}
              className="btn-primary"
            >
              {isProfileLoading ? "Checking…" : "Try again"}
            </button>
            <button
              type="button"
              onClick={() => {
                void router.push("/");
              }}
              className="btn-secondary"
            >
              Return home
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="dashboard-app flex min-h-dvh flex-col">
      <DashboardHeader
        config={config}
        open={open}
        panelId={panelId}
        buttonRef={buttonRef}
        onToggle={handleToggle}
      />
      <DashboardMobileNav
        config={config}
        open={open}
        panelId={panelId}
        onClose={handleMobileClose}
      />
      <div className="flex min-w-0 flex-1">
        <DashboardSidebar config={config} />
        <main id="main-content" className="min-w-0 flex-1">
          <div className="container-shell space-y-6 py-6 sm:space-y-8 sm:py-8 lg:py-10">
            <DashboardBreadcrumbs
              items={getDashboardBreadcrumbs(config, pathname)}
            />
            <div key={pathname} className="dashboard-route-enter">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
