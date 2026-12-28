import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicPackageCard } from "@/components/packages/public-package-card";
import { PackageFilters } from "@/components/packages/package-filters";
import { CatalogMessage, PackagesLoadingSkeleton } from "@/components/ui/catalog-states";
import { PageHeader } from "@/components/ui/page-header";
import {
  firstSearchParam,
  getCategories,
  getPackages,
  type CatalogQuery,
} from "@/lib/catalog-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catering Packages",
  description: "Browse catering packages on CaterPro.",
};

type PackagesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const ALLOWED_QUERY_KEYS = [
  "search",
  "categoryId",
  "minPrice",
  "maxPrice",
  "sort",
  "page",
  "limit",
] as const;

async function PackagesResults({
  catalogQuery,
}: {
  readonly catalogQuery: CatalogQuery;
}) {
  const [categoriesResult, packagesResult] = await Promise.all([
    getCategories({ limit: "100" }),
    getPackages(catalogQuery),
  ]);

  const initial = {
    search: catalogQuery.search ?? "",
    categoryId: catalogQuery.categoryId ?? "",
    minPrice: catalogQuery.minPrice ?? "",
    maxPrice: catalogQuery.maxPrice ?? "",
    sort: catalogQuery.sort ?? "createdAtDesc",
    page: Number(catalogQuery.page ?? "1") || 1,
  };
  const categories = categoriesResult.ok ? categoriesResult.data : [];
  const meta = packagesResult.ok ? (packagesResult.meta?.pagination ?? null) : null;

  const errorDetails =
    !packagesResult.ok && packagesResult.details
      ? `${packagesResult.message} ${packagesResult.details
          .map((detail) => `${detail.field}: ${detail.message}`)
          .join(" ")}`
      : null;

  return (
    <section className="container-shell min-w-0 space-y-8 py-12 sm:py-16 lg:py-20">
      {categoriesResult.ok ? null : (
        <CatalogMessage
          title="Categories are temporarily unavailable"
          description={categoriesResult.message}
        />
      )}

      <Suspense fallback={null}>
        <PackageFilters
          key={JSON.stringify(catalogQuery)}
          categories={categories}
          initial={initial}
          meta={meta}
          resultCount={packagesResult.ok ? packagesResult.data.length : 0}
          isPending={false}
        />
      </Suspense>

      {!packagesResult.ok ? (
        <CatalogMessage
          title={
            packagesResult.status === 422
              ? "Invalid search or filter options"
              : "Packages are temporarily unavailable"
          }
          description={errorDetails ?? packagesResult.message}
          action={{ label: "Reset filters", href: "/packages" }}
        />
      ) : packagesResult.data.length === 0 ? (
        <CatalogMessage
          title="No packages found"
          description="No packages match the current search or filters. Try clearing filters or searching another term."
          action={{ label: "Clear filters", href: "/packages" }}
        />
      ) : (
        <div>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">Catering packages</h2>
              <p className="mt-1 text-sm text-[#675A4A]">
                Showing {packagesResult.data.length} of {meta?.total ?? packagesResult.data.length}{" "}
                {meta?.total === 1 ? "package" : "packages"}.
              </p>
            </div>
            <p className="text-xs text-ink-muted">Prices shown are per person in BDT.</p>
          </div>

          <div className="anika-stagger grid min-w-0 gap-7 md:grid-cols-2 xl:grid-cols-3">
            {packagesResult.data.map((pkg) => (
              <div key={pkg.id} className="anika-reveal">
                <PublicPackageCard pkg={pkg} />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const rawParams = await searchParams;
  const query: Record<string, string> = {};
  for (const key of ALLOWED_QUERY_KEYS) {
    const value = firstSearchParam(rawParams[key]);
    if (value !== undefined && value !== "") {
      query[key] = value;
    }
  }
  const catalogQuery: CatalogQuery = query;

  return (
    <main id="main-content" className="min-w-0 bg-ivory">
      <PageHeader
        kicker="Catering services"
        title="Explore catering packages."
        lead="Compare fixed-price packages by per-person price, minimum guest requirement, and category using live catalog data."
      />

      <Suspense fallback={<PackagesLoadingSkeleton />}>
        <PackagesResults catalogQuery={catalogQuery} />
      </Suspense>
    </main>
  );
}
