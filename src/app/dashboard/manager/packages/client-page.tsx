"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError, getApi } from "@/lib/api-client";
import type { PublicCategory } from "@/lib/catalog-client";
import type { PackageDto } from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import {
  deleteManagerPackage,
  getManagerPackages,
  updateManagerPackage,
} from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 12;

type Filters = {
  readonly search?: string;
  readonly categoryId?: string;
  readonly minPrice?: string;
  readonly maxPrice?: string;
};

export default function ManagerPackagesPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isManager = role === "Catering Manager";

  const [draftSearch, setDraftSearch] = useState("");
  const [draftCategoryId, setDraftCategoryId] = useState("");
  const [draftMinPrice, setDraftMinPrice] = useState("");
  const [draftMaxPrice, setDraftMaxPrice] = useState("");
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const resource = useApiResource<PackageDto[]>(
    () => getManagerPackages({ ...filters, page, limit: PAGE_SIZE }),
    [filters, page],
    isManager,
  );
  const categoriesResource = useApiResource<PublicCategory[]>(
    () =>
      getApi<PublicCategory[]>("/api/v1/categories", {
        authenticated: false,
        query: { limit: 100 },
      }),
    [],
    isManager,
  );

  const categories = useMemo(
    () => categoriesResource.data ?? [],
    [categoriesResource.data],
  );
  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const category of categories) map.set(category.id, category.name);
    return map;
  }, [categories]);

  if (!isManager) return <DashboardLoading label="Confirming your role..." />;

  const meta = resource.meta?.pagination ?? null;
  const currentPage = meta?.page ?? page;
  const totalPages = meta?.totalPages ?? 0;
  const total = meta?.total ?? resource.data?.length ?? 0;
  const rows = resource.data ?? [];
  const hasFilters = Boolean(
    filters.search || filters.categoryId || filters.minPrice || filters.maxPrice,
  );

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minPrice = draftMinPrice.trim();
    const maxPrice = draftMaxPrice.trim();
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      setValidationMessage("Minimum price cannot exceed maximum price.");
      return;
    }
    setValidationMessage(null);
    setFilters({
      ...(draftSearch.trim() ? { search: draftSearch.trim() } : {}),
      ...(draftCategoryId ? { categoryId: draftCategoryId } : {}),
      ...(minPrice ? { minPrice } : {}),
      ...(maxPrice ? { maxPrice } : {}),
    });
    setPage(1);
  }

  function resetFilters() {
    setDraftSearch("");
    setDraftCategoryId("");
    setDraftMinPrice("");
    setDraftMaxPrice("");
    setValidationMessage(null);
    setFilters({});
    setPage(1);
  }

  async function handleDelete(packageId: string) {
    setBusyId(packageId);
    const result = await deleteManagerPackage(packageId);
    setBusyId(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Deletion blocked",
        description: describeApiError(result),
      });
      return;
    }
    showToast({ tone: "success", title: "Package deleted" });
    if (rows.length <= 1 && page > 1) {
      setPage((current) => Math.max(1, current - 1));
    } else {
      await resource.reload();
    }
  }

  async function handleToggleAvailability(pkg: PackageDto) {
    const nextStatus =
      pkg.availabilityStatus === "Available" ? "Unavailable" : "Available";
    setTogglingId(pkg.id);
    const result = await updateManagerPackage(pkg.id, {
      availabilityStatus: nextStatus,
    });
    setTogglingId(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Availability could not be updated",
        description: describeApiError(result),
      });
      return;
    }
    showToast({
      tone: "success",
      title: nextStatus === "Available" ? "Package marked available" : "Package marked unavailable",
      description:
        nextStatus === "Available"
          ? "New booking requests can be accepted again."
          : "New booking requests are paused; existing bookings are unchanged.",
    });
    await resource.reload();
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My packages"
        title="Your catering package catalog."
        description="Ownership-filtered package list. You control availability for your own packages; Admin-controlled visibility is shown read-only."
        actions={
          <Link href="/dashboard/manager/packages/new" className="btn-primary w-fit">
            Create package
          </Link>
        }
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="manager-package-filters-title">
        <h2 id="manager-package-filters-title" className="text-base font-bold text-ink">
          Search and filters
        </h2>
        <form
          onSubmit={applyFilters}
          className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="manager-package-search" className="field-label">
              Search
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="manager-package-search"
                type="search"
                className="field-input pl-10"
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                placeholder="Package name or description"
                maxLength={160}
              />
            </div>
          </div>

          <div>
            <label htmlFor="manager-package-category" className="field-label">
              Category
            </label>
            <select
              id="manager-package-category"
              className="field-input"
              value={draftCategoryId}
              onChange={(event) => setDraftCategoryId(event.target.value)}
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
            <label htmlFor="manager-package-min-price" className="field-label">
              Minimum price per person
            </label>
            <input
              id="manager-package-min-price"
              type="number"
              min={0}
              step="any"
              className="field-input"
              value={draftMinPrice}
              onChange={(event) => setDraftMinPrice(event.target.value)}
              placeholder="BDT"
            />
          </div>

          <div>
            <label htmlFor="manager-package-max-price" className="field-label">
              Maximum price per person
            </label>
            <input
              id="manager-package-max-price"
              type="number"
              min={0}
              step="any"
              className="field-input"
              value={draftMaxPrice}
              onChange={(event) => setDraftMaxPrice(event.target.value)}
              placeholder="BDT"
            />
          </div>

          <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-4">
            <button type="submit" className="btn-primary w-fit">
              Apply filters
            </button>
            <button
              type="button"
              className="btn-secondary w-fit"
              onClick={resetFilters}
              disabled={!hasFilters && !draftSearch && !draftCategoryId && !draftMinPrice && !draftMaxPrice}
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

        {categoriesResource.error ? (
          <p className="field-hint mt-3" role="alert">
            Categories could not be loaded: {categoriesResource.error}
          </p>
        ) : null}

        <p className="field-hint mt-3">
          Filters are applied by the backend within your own package records. Availability pauses
          or resumes new booking requests; Admin visibility controls public discoverability and
          cannot be changed by Managers.
        </p>
      </section>

      <section aria-labelledby="manager-packages-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="manager-packages-title" className="font-serif text-2xl text-ink">
            Your packages ({total})
          </h2>
          <button
            type="button"
            className="btn-secondary w-fit"
            onClick={() => void resource.reload()}
          >
            Refresh
          </button>
        </div>

        {resource.loading ? (
          <DashboardLoading label="Loading your packages..." />
        ) : resource.error ? (
          <DashboardError message={resource.error} onRetry={() => void resource.reload()} />
        ) : (
          <DataTable
            caption="Manager-owned packages"
            getRowKey={(pkg) => pkg.id}
            rows={rows}
            empty={
              hasFilters
                ? "No packages match the current filters."
                : "You have not created any packages yet."
            }
            columns={[
              {
                key: "name",
                header: "Package",
                render: (pkg) => (
                  <div>
                    <p className="font-semibold">{pkg.name}</p>
                    <p className="text-xs text-ink-muted">{pkg.shortDescription}</p>
                  </div>
                ),
              },
              {
                key: "category",
                header: "Category",
                render: (pkg) => categoryNameById.get(pkg.categoryId) ?? pkg.categoryId,
              },
              {
                key: "price",
                header: "Price per person",
                render: (pkg) => formatBdt(Number(pkg.pricePerPerson) || 0),
              },
              {
                key: "minGuests",
                header: "Minimum guests",
                render: (pkg) => pkg.minimumGuestCount,
              },
              {
                key: "menu",
                header: "Menu items",
                render: (pkg) => pkg.menuItems.length,
              },
              {
                key: "availability",
                header: "Availability",
                render: (pkg) => (
                  <div className="space-y-2">
                    <StatusBadge label={pkg.availabilityStatus} />
                    <button
                      type="button"
                      className="block text-xs font-semibold text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={togglingId === pkg.id}
                      onClick={() => void handleToggleAvailability(pkg)}
                    >
                      {togglingId === pkg.id
                        ? "Updating..."
                        : pkg.availabilityStatus === "Available"
                          ? "Mark unavailable"
                          : "Mark available"}
                    </button>
                  </div>
                ),
              },
              {
                key: "visibility",
                header: "Visibility (Admin)",
                render: (pkg) => <StatusBadge label={pkg.visibility} />,
              },
              {
                key: "updated",
                header: "Updated",
                render: (pkg) => pkg.updatedAt.slice(0, 10),
              },
              {
                key: "actions",
                header: "Manage",
                render: (pkg) => (
                  <div className="flex flex-wrap items-start gap-2">
                    <Link
                      href={`/dashboard/manager/packages/${pkg.id}/edit`}
                      className="inline-flex min-h-[2.25rem] items-center font-semibold text-brand hover:underline"
                    >
                      Edit
                    </Link>
                    <ConfirmationDialog
                      triggerLabel="Delete"
                      title={`Delete ${pkg.name}?`}
                      description="This permanently removes the package only when no historical bookings reference it. If bookings exist, the backend blocks deletion to preserve history."
                      confirmLabel="Confirm delete"
                      busy={busyId === pkg.id}
                      onConfirm={() => handleDelete(pkg.id)}
                    />
                  </div>
                ),
              },
            ]}
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {resource.loading
              ? "Loading packages..."
              : `Showing ${rows.length} of ${total} ${total === 1 ? "package" : "packages"}.`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink-muted">
              {totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : "Page 1 of 1"}
            </span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={resource.loading || currentPage <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => current + 1)}
              disabled={resource.loading || currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>

        <p className="field-hint">
          Unavailable or Admin-hidden packages cannot accept new booking requests. Package price
          changes apply only to future bookings; existing booking snapshots and historical records
          stay immutable.
        </p>
      </section>
    </div>
  );
}
