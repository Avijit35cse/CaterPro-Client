"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PublicPackageCard } from "@/components/packages/public-package-card";
import { SpinnerIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import { getWishlist, removeFromWishlist } from "@/lib/customer-client";
import type { WishlistItemDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

export default function CustomerWishlistClientPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isCustomer = role === "Customer";
  const [busyPackageId, setBusyPackageId] = useState<string | null>(null);
  const wishlist = useApiResource<WishlistItemDto[]>(
    () => getWishlist(),
    [],
    isCustomer,
  );

  async function handleRemove(packageId: string) {
    setBusyPackageId(packageId);
    const result = await removeFromWishlist(packageId);
    setBusyPackageId(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Package could not be removed",
        description: describeApiError(result),
      });
      return;
    }
    showToast({ tone: "success", title: "Removed from wishlist" });
    await wishlist.reload();
  }

  if (!isCustomer) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const items = wishlist.data ?? [];

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Saved packages"
        title="Your wishlist"
        description="Keep catering packages you are considering for future events. Saved packages can be opened for details or removed at any time."
        actions={
          <Link href="/dashboard/customer/packages" className="btn-secondary w-fit">
            Explore packages
          </Link>
        }
      />

      {wishlist.loading ? (
        <DashboardLoading label="Loading your wishlist..." />
      ) : wishlist.error ? (
        <DashboardError
          message={wishlist.error}
          onRetry={() => void wishlist.reload()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved packages yet"
          description="Save a package from its detail page and it will appear here for quick access."
          action={
            <Link href="/dashboard/customer/packages" className="btn-primary w-fit">
              Browse packages
            </Link>
          }
        />
      ) : (
        <section aria-labelledby="wishlist-items-title" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="wishlist-items-title" className="font-serif text-2xl text-ink">
                Saved packages
              </h2>
              <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
                {items.length} {items.length === 1 ? "package" : "packages"} saved.
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article key={item.packageId} className="flex min-w-0 flex-col gap-3">
                {item.package ? (
                  <PublicPackageCard pkg={item.package} />
                ) : (
                  <div className="surface-card flex min-h-[16rem] flex-col items-center justify-center p-6 text-center">
                    <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#DE6F6F]">
                      Unavailable package
                    </p>
                    <h3 className="mt-2 font-serif text-xl text-ink">
                      This package is no longer publicly available.
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-ink-muted">
                      {item.unavailableReason ??
                        "It may have been hidden or removed by its catering business."}
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  className="btn-secondary w-full"
                  disabled={busyPackageId === item.packageId}
                  onClick={() => void handleRemove(item.packageId)}
                >
                  {busyPackageId === item.packageId ? (
                    <SpinnerIcon className="h-4 w-4 animate-spin" />
                  ) : null}
                  Remove from wishlist
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
