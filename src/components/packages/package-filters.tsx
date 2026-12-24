"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon, SpinnerIcon } from "@/components/ui/icons";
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
    <section className="surface-card p-5 sm:p-6" aria-labelledby="package-filters-title">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="package-filters-title" className="text-base font-bold text-ink">
            Search and filters
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Search, category, price per person, and ordering are applied by the backend catalog API.
          </p>
        </div>
        {isPending ? (
          <span className="inline-flex items-center gap-2 text-sm text-ink-muted" role="status">
            <SpinnerIcon className="h-4 w-4 animate-spin" />
            Updating results
          </span>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="package-search" className="field-label">
            Search packages
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="package-search"
              name="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="field-input pl-10"
              placeholder="Search term"
            />
          </div>
        </div>

        <div>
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

        <div>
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

        <div>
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

        <div>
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

        <div className="flex items-end gap-3 lg:col-span-3">
          <button type="submit" className="btn-primary" disabled={isPending}>
            Apply filters
          </button>
          <button
            type="button"
            className="btn-secondary"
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

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted" aria-live="polite">
          {isPending
            ? "Loading packages..."
            : `${total} ${total === 1 ? "package" : "packages"} found${hasFilters ? " for the current filters" : ""}.`}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-ink-muted">
            {totalPages > 0 ? `Page ${page} of ${totalPages}` : "Page 1 of 1"}
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handlePageChange(page - 1)}
            disabled={isPending || page <= 1}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handlePageChange(page + 1)}
            disabled={isPending || page >= totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
