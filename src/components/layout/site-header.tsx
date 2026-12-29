"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ArrowRightIcon, CloseIcon, MenuIcon, SpinnerIcon } from "@/components/ui/icons";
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

  function handleNavLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    const hashIndex = href.indexOf("#");
    if (hashIndex < 0) {
      if (open) closeMenu(false);
      return;
    }

    const basePath = href.slice(0, hashIndex) || "/";
    if (pathname !== basePath) {
      if (open) closeMenu(false);
      return;
    }

    const target = document.getElementById(href.slice(hashIndex + 1));
    if (!target) return;

    event.preventDefault();
    if (open) closeMenu(false);
    window.history.replaceState(null, "", href);
    requestAnimationFrame(() => {
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  }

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
    <header className="sticky top-0 z-50 border-b border-[#DBD4C2]/20 bg-[#442E13]/95 text-[#F2EADA] shadow-[0_12px_35px_rgba(68,46,19,0.22)] backdrop-blur-xl">
      <div className="container-shell">
        <div className="flex min-h-[4.75rem] items-center justify-between gap-4 sm:min-h-[5.25rem]">
          <BrandMark inverse priority />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(event) => handleNavLinkClick(event, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`border-b py-3 text-[0.76rem] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-[#F3AE58] hover:text-[#F3AE58] ${
                    active
                      ? "border-[#F3AE58] text-[#F3AE58]"
                      : "border-transparent text-[#F2EADA]/75"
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
                className="inline-flex items-center gap-2 text-sm text-[#F2EADA]/70"
                role="status"
              >
                <SpinnerIcon className="h-4 w-4 animate-spin text-[#F3AE58]" />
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
                  className={`px-3 py-2 text-sm font-semibold transition-colors hover:text-[#F3AE58] ${
                    isActive("/login") ? "text-[#F3AE58]" : "text-[#F2EADA]/80"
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
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F2EADA]/25 bg-white/5 text-[#F2EADA] transition-colors hover:border-[#F3AE58] hover:bg-[#F3AE58] hover:text-[#442E13] lg:hidden"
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
        className={`max-h-[calc(100dvh-4.75rem)] overflow-y-auto border-t border-[#DBD4C2]/20 bg-[#442E13] text-[#F2EADA] shadow-2xl lg:hidden ${open ? "block" : "hidden"}`}
      >
        <nav className="container-shell py-5" aria-label="Mobile primary">
          <div className="flex flex-col gap-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(event) => handleNavLinkClick(event, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? "bg-[#F3AE58] text-[#442E13]"
                      : "text-[#F2EADA]/80 hover:bg-white/10 hover:text-[#F3AE58]"
                  }`}
                >
                  {item.label}
                  <ArrowRightIcon className="h-4 w-4 shrink-0" />
                </Link>
              );
            })}
          </div>
          {isPending ? (
            <p className="mt-5 flex items-center gap-2 border-t border-[#DBD4C2]/20 pt-5 text-sm text-[#F2EADA]/70" role="status">
              <SpinnerIcon className="h-4 w-4 animate-spin text-[#F3AE58]" />
              Checking session
            </p>
          ) : user ? (
            <div className="mt-5 grid min-w-0 gap-3 border-t border-[#DBD4C2]/20 pt-5">
              <p className="min-w-0 break-words text-sm text-[#F2EADA]/70">
                Signed in as <span className="font-semibold text-[#F3AE58]">{user.name}</span>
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
                className="btn-secondary w-full border-[#F2EADA]/30 text-[#F2EADA] hover:border-[#F3AE58] hover:bg-[#F3AE58] hover:text-[#442E13]"
              >
                {signingOut && <SpinnerIcon className="h-4 w-4 animate-spin" />}
                {signingOut ? "Logging out…" : "Log out"}
              </button>
              {signOutError && (
                <p role="alert" className="text-xs text-[#DE6F6F]">
                  {signOutError}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5 grid gap-3 border-t border-[#DBD4C2]/20 pt-5 min-[420px]:grid-cols-2">
              <Link
                href="/login"
                className="btn-secondary w-full border-[#F2EADA]/30 text-[#F2EADA] hover:border-[#F3AE58] hover:bg-[#F3AE58] hover:text-[#442E13]"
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
