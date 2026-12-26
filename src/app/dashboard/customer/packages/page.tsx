import type { Metadata } from "next";
import Link from "next/link";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PackageCard } from "@/components/packages/package-card";
import { CatalogMessage } from "@/components/ui/catalog-states";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getPackages } from "@/lib/catalog-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Packages",
  description: "Browse catering packages and request a booking.",
};

export default async function CustomerPackagesPage() {
  const result = await getPackages({ sort: "createdAtDesc", limit: "100" });

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Explore catering packages"
        title="Find the right menu for your event."
        description="Browse fixed-price packages with their embedded menus, then open a package to submit a booking request."
        actions={
          <Link href="/dashboard/customer/bookings" className="btn-secondary w-fit">
            View my bookings
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section aria-labelledby="customer-packages-title" className="space-y-4">
        <div>
          <h2 id="customer-packages-title" className="font-serif text-2xl text-ink">
            Available packages
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Prices shown are per person in BDT. Final totals are calculated by the backend when
            you submit a booking request.
          </p>
        </div>

        {!result.ok ? (
          <CatalogMessage
            title="Packages are temporarily unavailable"
            description={result.message}
            action={{ label: "Try again", href: "/dashboard/customer/packages" }}
          />
        ) : result.data.length === 0 ? (
          <CatalogMessage
            title="No packages available yet"
            description="There are no catering packages to explore right now. Please check back later."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {result.data.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
