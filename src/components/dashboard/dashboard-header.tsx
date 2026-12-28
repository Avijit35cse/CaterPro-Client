"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandMark } from "@/components/layout/brand-mark";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import type { DashboardNavConfig } from "@/lib/dashboard-nav";

type DashboardHeaderProps = {
  config: DashboardNavConfig;
  open: boolean;
  panelId: string;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onToggle: () => void;
};

export function DashboardHeader({
  config,
  open,
  panelId,
  buttonRef,
  onToggle,
}: DashboardHeaderProps) {
  const { user, role } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[#DBD4C2]/80 bg-[#F7F1E7]/88 shadow-[0_4px_20px_rgba(68,46,19,0.04)] backdrop-blur-xl supports-[backdrop-filter]:bg-[#F7F1E7]/80">
      <div className="container-shell flex min-h-16 items-center justify-between gap-2 sm:min-h-[4.5rem] sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark compact priority />
          <span className="hidden h-6 w-px bg-[#DBD4C2] md:block" aria-hidden="true" />
          <span className="hidden items-center gap-2 rounded-full border border-[#DBD4C2] bg-white px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-[#442E13] shadow-sm sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F3AE58]" aria-hidden="true" />
            {config.roleLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden items-center rounded-full border border-transparent px-3.5 py-2 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#675A4A] transition-colors hover:border-[#DBD4C2] hover:bg-white hover:text-[#442E13] lg:inline-flex"
          >
            Public site
          </Link>
          {user ? (
            <ProfileMenu
              compact
              name={user.name}
              email={user.email}
              imageUrl={user.image}
              role={role}
            />
          ) : null}
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DBD4C2] bg-white text-[#442E13] transition-colors hover:border-[#F3AE58] hover:bg-[#FCE9D2] hover:text-[#442E13] lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close dashboard menu" : "Open dashboard menu"}
            onClick={onToggle}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
