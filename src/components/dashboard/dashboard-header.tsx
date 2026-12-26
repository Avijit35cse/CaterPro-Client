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
    <header className="sticky top-0 z-50 border-b border-[#E2E6DF] bg-white/92 backdrop-blur-xl supports-[backdrop-filter]:bg-white/85">
      <div className="container-shell flex min-h-16 items-center justify-between gap-2 sm:min-h-[4.5rem] sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark compact />
          <span className="hidden h-6 w-px bg-[#E2E6DF] md:block" aria-hidden="true" />
          <span className="hidden items-center gap-2 rounded-full border border-[#dbe6df] bg-[#eef5f0] px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[#173D32] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D9B979]" aria-hidden="true" />
            {config.roleLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden items-center rounded-lg px-2.5 py-2 text-sm font-medium text-[#66716A] transition-colors hover:bg-[#F4F5F0] hover:text-[#173D32] lg:inline-flex"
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
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E6DF] bg-white text-[#252923] transition-colors hover:border-[#173D32]/30 hover:bg-[#F4F5F0] hover:text-[#173D32] lg:hidden"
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
