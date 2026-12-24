"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { CloseIcon, MenuIcon, SpinnerIcon } from "@/components/ui/icons";
import { PUBLIC_NAV_ITEMS } from "@/lib/site-data";
import { getDashboardHrefForRole } from "@/lib/auth-client";
import { BrandMark } from "./brand-mark";
import { ProfileMenu } from "./profile-menu";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isPending, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [restoreFocus, setRestoreFocus] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setRestoreFocus(false);
    if (open) setOpen(false);
  }

  function closeMenu(returnFocus: boolean) {
    setRestoreFocus(returnFocus);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) {
      if (restoreFocus) buttonRef.current?.focus();
      return;
    }

    const firstLink = panelRef.current?.querySelector<HTMLElement>("a[href]");
    firstLink?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu(true);
        return;
      }
      if (
        event.key === "Tab" &&
        panelRef.current &&
        window.getComputedStyle(panelRef.current).display !== "none"
      ) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, restoreFocus]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleMobileSignOut() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      closeMenu(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Unable to log out.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  const dashboardHref = getDashboardHrefForRole(role);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="container-shell">
        <div className="flex min-h-[4.75rem] items-center justify-between gap-4">
          <BrandMark />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-[0.94rem] font-medium transition-colors hover:text-brand ${
                    active ? "text-brand" : "text-ink-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {isPending ? (
              <span
                className="inline-flex items-center gap-2 text-sm text-ink-muted"
                role="status"
              >
                <SpinnerIcon className="h-4 w-4 animate-spin text-brand" />
                Checking session
              </span>
            ) : user ? (
              <ProfileMenu
                name={user.name}
                email={user.email}
                imageUrl={user.image}
                role={role}
              />
            ) : (
              <>
                <Link
                  href="/login"
                  aria-current={isActive("/login") ? "page" : undefined}
                  className={`px-3 py-2 text-[0.94rem] font-semibold transition-colors hover:text-brand ${
                    isActive("/login") ? "text-brand" : "text-ink-muted"
                  }`}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="btn-primary min-h-[2.75rem] px-5 py-2.5"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            ref={buttonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-brand hover:text-brand lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => {
              if (open) {
                closeMenu(true);
              } else {
                setRestoreFocus(false);
                setOpen(true);
              }
            }}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id={panelId}
        ref={panelRef}
        className={`border-t border-line bg-paper lg:hidden ${open ? "block" : "hidden"}`}
      >
        <nav className="container-shell py-4" aria-label="Mobile primary">
          <div className="flex flex-col">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-2 py-3 text-base font-medium transition-colors hover:bg-brand-soft hover:text-brand ${
                    active ? "text-brand" : "text-ink"
                  }`}
                  onClick={() => closeMenu(false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          {isPending ? (
            <p className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm text-ink-muted" role="status">
              <SpinnerIcon className="h-4 w-4 animate-spin text-brand" />
              Checking session
            </p>
          ) : user ? (
            <div className="mt-4 grid gap-3 border-t border-line pt-4">
              <p className="text-sm font-semibold text-ink">
                Signed in as <span className="text-brand">{user.name}</span>
              </p>
              <Link
                href={dashboardHref}
                className="btn-primary w-full"
                onClick={() => closeMenu(false)}
              >
                Dashboard
              </Link>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleMobileSignOut()}
                className="btn-secondary w-full"
              >
                {signingOut && <SpinnerIcon className="h-4 w-4 animate-spin" />}
                {signingOut ? "Logging out…" : "Log out"}
              </button>
              {signOutError && (
                <p role="alert" className="text-xs text-[#a33f34]">
                  {signOutError}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <Link
                href="/login"
                className="btn-secondary w-full"
                onClick={() => closeMenu(false)}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="btn-primary w-full"
                onClick={() => closeMenu(false)}
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
