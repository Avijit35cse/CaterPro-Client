"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { SpinnerIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "@/lib/customer-client";
import { isWishlistPackageSaved } from "@/lib/wishlist-state";

type WishlistToggleButtonProps = {
  readonly packageId: string;
  readonly className?: string;
};

export function WishlistToggleButton({
  packageId,
  className = "btn-secondary w-full",
}: WishlistToggleButtonProps) {
  const { role, user, profile, isPending, isProfileLoading } = useAuth();
  const { showToast } = useToast();
  const [saved, setSaved] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadKey =
    role === "Customer"
      ? `${packageId}:${user?.id ?? ""}:${profile?.id ?? ""}`
      : null;
  const loading = role === "Customer" && loadedKey !== loadKey;

  useEffect(() => {
    if (!loadKey) return;

    let active = true;
    void getWishlist().then((result) => {
      if (!active) return;
      if (result.ok) {
        setSaved(isWishlistPackageSaved(result.data, packageId));
        setError(null);
      } else {
        setError(describeApiError(result));
      }
      setLoadedKey(loadKey);
    });
    return () => {
      active = false;
    };
  }, [loadKey, packageId]);

  if (isPending || isProfileLoading) {
    return (
      <button type="button" className={className} disabled>
        Checking wishlist...
      </button>
    );
  }

  if (role !== "Customer") {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/packages/${packageId}`)}`}
        className={className}
      >
        Log in to save
      </Link>
    );
  }

  async function handleToggle() {
    setBusy(true);
    setError(null);
    const result = saved
      ? await removeFromWishlist(packageId)
      : await addToWishlist(packageId);
    setBusy(false);

    if (!result.ok) {
      setError(describeApiError(result));
      showToast({
        tone: "error",
        title: saved ? "Could not remove package" : "Could not save package",
        description: describeApiError(result),
      });
      return;
    }

    setSaved(!saved);
    showToast({
      tone: "success",
      title: saved ? "Removed from wishlist" : "Saved to wishlist",
      description: saved
        ? "The package was removed from your saved packages."
        : "You can find this package in My wishlist.",
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        className={className}
        disabled={busy || loading}
        onClick={() => void handleToggle()}
      >
        {busy && <SpinnerIcon className="h-4 w-4 animate-spin" />}
        {loading
          ? "Checking wishlist..."
          : saved
            ? "Remove from wishlist"
            : "Save to wishlist"}
      </button>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
