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
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="container-shell flex min-h-[4.75rem] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandMark />
          <span className="hidden rounded-full border border-line bg-[#faf4eb] px-3 py-1 text-xs font-semibold text-ink-muted sm:inline-flex">
            {config.roleLabel} workspace
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden text-sm font-semibold text-brand hover:underline lg:inline-flex"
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-brand hover:text-brand lg:hidden"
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
