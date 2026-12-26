"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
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
        className="absolute inset-0 h-full w-full cursor-default bg-[#102E26]/60 backdrop-blur-sm"
        onClick={() => onClose(true)}
      />

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-label={`${config.roleLabel} dashboard navigation`}
        className="absolute inset-y-0 right-0 flex h-dvh w-[min(21rem,calc(100vw-2rem))] flex-col bg-[#173D32] text-[#F7F4EC] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[#D9B979]">
              CaterPro workspace
            </p>
            <p className="mt-1 truncate text-base font-semibold text-white">
              {config.roleLabel}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close dashboard menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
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
                <p className="px-3 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/40">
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
                              ? "bg-[#F7F4EC] text-[#173D32]"
                              : "text-white/75 hover:bg-white/[0.08] hover:text-white"
                          }`}
                          onClick={() => onClose(false)}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? "bg-[#C87553]" : "bg-white/25"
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

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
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
