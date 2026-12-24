"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ChevronDownIcon, SpinnerIcon } from "@/components/ui/icons";
import { getDashboardHrefForRole, type AuthRole } from "@/lib/auth-client";

type ProfileMenuProps = {
  name: string;
  email: string;
  imageUrl?: string | null;
  role: AuthRole | null;
  compact?: boolean;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

export function ProfileMenu({
  name,
  email,
  imageUrl,
  role,
  compact = false,
}: ProfileMenuProps) {
  const { signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(null);

    try {
      await signOut();
      setOpen(false);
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

  const avatar = imageUrl ? (
    <Image
      src={imageUrl}
      alt=""
      width={36}
      height={36}
      unoptimized
      className="h-9 w-9 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand"
    >
      {getInitials(name)}
    </span>
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-[2.75rem] items-center gap-2 rounded-full border border-line bg-white px-2 py-1 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
      >
        {avatar}
        {!compact && (
          <span className="hidden max-w-[9rem] truncate sm:inline">{name}</span>
        )}
        <ChevronDownIcon className="h-4 w-4 text-ink-muted" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account actions"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-white p-2 shadow-lg"
        >
          <div className="border-b border-line px-3 py-2.5">
            <p className="text-sm font-bold text-ink">{name}</p>
            <p className="truncate text-xs text-ink-muted">{email}</p>
          </div>
          <Link
            role="menuitem"
            href={getDashboardHrefForRole(role)}
            className="mt-1 block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-soft hover:text-brand"
            onClick={() => setOpen(false)}
          >
            Dashboard
          </Link>
          <button
            role="menuitem"
            type="button"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-[#8d3d31] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {signingOut && <SpinnerIcon className="h-4 w-4 animate-spin" />}
            {signingOut ? "Logging out…" : "Log out"}
          </button>
          {signOutError && (
            <p role="alert" className="px-3 py-2 text-xs text-[#a33f34]">
              {signOutError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
