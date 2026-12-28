"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BrandLogo } from "@/components/layout/brand-mark";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/icons";
import {
  groupDashboardNavItems,
  type DashboardNavConfig,
} from "@/lib/dashboard-nav";

type DashboardMobileNavProps = {
  config: DashboardNavConfig;
  open: boolean;
  panelId: string;
  onClose: (returnFocus: boolean) => void;
};

export function DashboardMobileNav({
  config,
  open,
  panelId,
  onClose,
}: DashboardMobileNavProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const groups = groupDashboardNavItems(config.items);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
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
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dashboard menu"
        className="absolute inset-0 h-full w-full cursor-default bg-[#2d1d0b]/70 backdrop-blur-sm"
        onClick={() => onClose(true)}
      />

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-label={`${config.roleLabel} dashboard navigation`}
        className="absolute inset-y-0 right-0 flex h-dvh w-[min(21rem,calc(100vw-2rem))] flex-col border-l border-[#DBD4C2]/15 bg-[linear-gradient(180deg,#442E13_0%,#38250f_58%,#2d1d0b_100%)] text-[#F2EADA] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#DBD4C2]/15 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo inverse className="brand-logo-prominent h-12 w-12" />
            <div className="min-w-0">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#F3AE58]">
                CaterPro workspace
              </p>
              <p className="mt-1 truncate font-serif text-lg font-normal tracking-[0.01em] text-[#F2EADA]">
                {config.roleLabel}
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close dashboard menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DBD4C2]/20 text-[#F2EADA]/85 transition-colors hover:border-[#F3AE58] hover:bg-[#F3AE58] hover:text-[#442E13]"
            onClick={() => onClose(true)}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav
          aria-label={`${config.roleLabel} mobile navigation`}
          className="dashboard-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5"
        >
          <div className="space-y-6">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#F2EADA]/42">
                  {group.label}
                </p>
                <ul className="mt-2 space-y-1">
                  {group.items.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`dashboard-sidebar-link flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                            active
                              ? "bg-[#F3AE58] text-[#442E13] shadow-[0_8px_20px_rgba(0,0,0,0.14)]"
                              : "text-[#F2EADA]/75 hover:bg-white/[0.08] hover:text-[#F2EADA]"
                          }`}
                          onClick={() => onClose(false)}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? "bg-[#442E13]" : "bg-[#DBD4C2]/35"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-[#DBD4C2]/15 p-4">
          <Link
            href="/"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#F2EADA]/10 px-3 py-3 text-sm font-medium text-[#F2EADA]/75 transition-colors hover:border-[#F3AE58]/40 hover:bg-[#F3AE58]/10 hover:text-[#F3AE58]"
            onClick={() => onClose(false)}
          >
            Back to public site
            <ArrowRightIcon className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
