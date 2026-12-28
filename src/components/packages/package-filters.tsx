"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, ChevronDownIcon, SearchIcon, SpinnerIcon } from "@/components/ui/icons";
import {
  PACKAGE_SORT_OPTIONS,
  type PaginationMeta,
  type PublicCategory,
} from "@/lib/catalog-client";

type PackageFiltersProps = {
  readonly categories: readonly PublicCategory[];
  readonly initial: {
    readonly search: string;
    readonly categoryId: string;
    readonly minPrice: string;
    readonly maxPrice: string;
    readonly sort: string;
    readonly page: number;
  };
  readonly meta: PaginationMeta | null;
  readonly resultCount: number;
  readonly isPending: boolean;
};

function buildQueryString(params: {
  search: string;
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: number;
}): string {
  const next = new URLSearchParams();
  if (params.search.trim()) next.set("search", params.search.trim());
  if (params.categoryId) next.set("categoryId", params.categoryId);
  if (params.minPrice.trim()) next.set("minPrice", params.minPrice.trim());
  if (params.maxPrice.trim()) next.set("maxPrice", params.maxPrice.trim());
  if (params.sort && params.sort !== "createdAtDesc") next.set("sort", params.sort);
  if (params.page > 1) next.set("page", String(params.page));
  return next.toString();
}

export function PackageFilters({
  categories,
  initial,
  meta,
  resultCount,
  isPending,
}: PackageFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initial.search);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [minPrice, setMinPrice] = useState(initial.minPrice);
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice);
  const [sort, setSort] = useState(initial.sort);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  function navigate(queryString: string) {
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (minPrice.trim() && maxPrice.trim() && Number(minPrice) > Number(maxPrice)) {
      setValidationMessage("Minimum price cannot exceed maximum price.");
      return;
    }
    setValidationMessage(null);

    navigate(
      buildQueryString({
        search,
        categoryId,
        minPrice,
        maxPrice,
        sort,
        page: 1,
      }),
    );
  }

  function handleClear() {
    setSearch("");
    setCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("createdAtDesc");
    setValidationMessage(null);
    navigate("");
  }

  function handlePageChange(page: number) {
    const existing = new URLSearchParams(searchParams.toString());
    existing.set("page", String(page));
    navigate(existing.toString());
  }

  const page = meta?.page ?? initial.page;
  const totalPages = meta?.totalPages ?? 0;
  const total = meta?.total ?? resultCount;
  const hasFilters = Boolean(
    search || categoryId || minPrice || maxPrice || (sort && sort !== "createdAtDesc"),
  );

  return (
    <section
      className="anika-reveal min-w-0 rounded-[0.875rem] border border-[#DBD4C2] bg-white p-5 shadow-[0_18px_45px_rgba(68,46,19,0.08)] sm:p-7"
      aria-labelledby="package-filters-title"
    >
      <div className="flex min-w-0 items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#DE6F6F]">
            Refine the collection
          </p>
          <h2 id="package-filters-title" className="mt-2 font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
            Search and filters
          </h2>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-forest/20 px-4 py-2 text-xs font-semibold text-forest lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="package-filter-fields"
          onClick={() => setFiltersOpen((current) => !current)}
        >
          {filtersOpen ? "Hide" : "Show"}
          <ChevronDownIcon className={`h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      <p className="mt-2 text-sm leading-6 text-ink-muted">
        Search, category, price per person, and ordering are applied by the live catalog API.
      </p>

      <div id="package-filter-fields" className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
        <form onSubmit={handleSubmit} className="mt-6 grid min-w-0 gap-4 border-t border-line pt-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <label htmlFor="package-search" className="field-label">
              Search packages
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="package-search"
                name="search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="field-input pl-10"
                placeholder="Name or description"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label htmlFor="package-category" className="field-label">
              Category
            </label>
            <select
              id="package-category"
              name="categoryId"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="field-input"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="package-min-price" className="field-label">
              Minimum price per person
            </label>
            <input
              id="package-min-price"
              name="minPrice"
              type="number"
              min={0}
              step="any"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="field-input"
              placeholder="BDT"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="package-max-price" className="field-label">
              Maximum price per person
            </label>
            <input
              id="package-max-price"
              name="maxPrice"
              type="number"
              min={0}
              step="any"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="field-input"
              placeholder="BDT"
            />
          </div>

          <div className="min-w-0 md:col-span-2 lg:col-span-2">
            <label htmlFor="package-sort" className="field-label">
              Sort by
            </label>
            <select
              id="package-sort"
              name="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="field-input"
            >
              {PACKAGE_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3 min-[420px]:flex-row md:col-span-2 md:items-end lg:col-span-2">
            <button type="submit" className="btn-primary min-[420px]:w-fit" disabled={isPending}>
              Apply filters
            </button>
            <button
              type="button"
              className="btn-secondary min-[420px]:w-fit"
              onClick={handleClear}
              disabled={isPending || !hasFilters}
            >
              Clear filters
            </button>
          </div>
        </form>

        {validationMessage ? (
          <p className="field-error mt-3" role="alert">
            {validationMessage}
          </p>
        ) : null}
      </div>

      <div className="mt-6 flex min-w-0 flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {isPending
              ? "Loading packages..."
              : `${total} ${total === 1 ? "package" : "packages"} found${hasFilters ? " for the current filters" : ""}.`}
          </p>
          {isPending ? (
            <span className="mt-2 inline-flex items-center gap-2 text-xs text-ink-muted" role="status">
              <SpinnerIcon className="h-3.5 w-3.5 animate-spin text-[#F3AE58]" />
              Updating results
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {totalPages > 0 ? `Page ${page} of ${totalPages}` : "Page 1 of 1"}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-forest/20 px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-45"
              onClick={() => handlePageChange(page - 1)}
              disabled={isPending || page <= 1}
            >
              <ArrowRightIcon className="h-3.5 w-3.5 rotate-180" />
              Previous
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-forest/20 px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-45"
              onClick={() => handlePageChange(page + 1)}
              disabled={isPending || page >= totalPages}
            >
              Next
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
