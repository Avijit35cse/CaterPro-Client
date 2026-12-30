"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { FormField } from "@/components/ui/form-field";
import { SearchIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import {
  deleteAdminPackage,
  getAdminCategories,
  getAdminManagers,
  getAdminPackages,
  updateAdminPackage,
} from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type {
  CategoryDto,
  PackageDto,
  PackageVisibility,
  UserSummaryDto,
} from "@/lib/domain-types";
import { formatBdt } from "@/lib/format";
import { resolvePackageImages } from "@/lib/package-images";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 12;

type Filters = {
  readonly search?: string;
  readonly categoryId?: string;
  readonly managerId?: string;
  readonly minPrice?: string;
  readonly maxPrice?: string;
};

type DraftAdminMenuItem = {
  readonly key: string;
  readonly menuItemId?: string;
  name: string;
  foodCategory: string;
  description: string;
  imageUrl: string;
  price: string;
};

function normalizeHttpUrl(value: string): string | null {
  const trimmed = value.trim();
  if (
    trimmed === "" ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    !/^https?:\/\//i.test(trimmed)
  ) {
    return null;
  }

  try {
    const url = new URL(trimmed);
    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.hostname.length === 0
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function toDraftMenuItems(pkg: PackageDto): DraftAdminMenuItem[] {
  return pkg.menuItems.map((item, index) => ({
    key: item.menuItemId || `existing-${index}`,
    ...(item.menuItemId ? { menuItemId: item.menuItemId } : {}),
    name: item.name,
    foodCategory: item.foodCategory,
    description: item.description ?? "",
    imageUrl: item.imageUrl ?? "",
    price: item.price ?? "",
  }));
}

function displayMoney(value: string): string {
  const n = Number(value);
  return Number.isFinite(n) ? formatBdt(n) : `BDT ${value}`;
}

function displayUser(user: UserSummaryDto | undefined, fallbackId: string): string {
  if (!user) return fallbackId;
  return user.businessProfile?.businessName || user.name || user.email || fallbackId;
}

export default function AdminPackagesClientPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";

  const [draftSearch, setDraftSearch] = useState("");
  const [draftCategoryId, setDraftCategoryId] = useState("");
  const [draftManagerId, setDraftManagerId] = useState("");
  const [draftMinPrice, setDraftMinPrice] = useState("");
  const [draftMaxPrice, setDraftMaxPrice] = useState("");
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<PackageDto | null>(null);
  const [edit, setEdit] = useState<PackageDto | null>(null);
  const [editName, setEditName] = useState("");
  const [editShort, setEditShort] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editMinGuests, setEditMinGuests] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editAdditional, setEditAdditional] = useState("");
  const [editImagesText, setEditImagesText] = useState("");
  const [editMenuItems, setEditMenuItems] = useState<DraftAdminMenuItem[]>([]);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editVisibility, setEditVisibility] = useState<PackageVisibility>("Visible");

  const packages = useApiResource<PackageDto[]>(
    () => getAdminPackages({ ...filters, page, limit: PAGE_SIZE }),
    [filters, page],
    isAdmin,
  );
  const categories = useApiResource<CategoryDto[]>(
    () => getAdminCategories({ limit: 100 }),
    [],
    isAdmin,
  );
  const managers = useApiResource<UserSummaryDto[]>(
    () => getAdminManagers({ limit: 100 }),
    [],
    isAdmin,
  );

  const categoryById = useMemo(() => {
    const map = new Map<string, CategoryDto>();
    for (const c of categories.data ?? []) map.set(c.id, c);
    return map;
  }, [categories.data]);

  const managerById = useMemo(() => {
    const map = new Map<string, UserSummaryDto>();
    for (const m of managers.data ?? []) map.set(m.id, m);
    return map;
  }, [managers.data]);

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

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
      ...(draftManagerId ? { managerId: draftManagerId } : {}),
      ...(minPrice ? { minPrice } : {}),
      ...(maxPrice ? { maxPrice } : {}),
    });
    setPage(1);
  }

  function resetFilters() {
    setDraftSearch("");
    setDraftCategoryId("");
    setDraftManagerId("");
    setDraftMinPrice("");
    setDraftMaxPrice("");
    setValidationMessage(null);
    setFilters({});
    setPage(1);
  }

  function openEdit(pkg: PackageDto) {
    setSelected(null);
    setEdit(pkg);
    setEditName(pkg.name);
    setEditShort(pkg.shortDescription);
    setEditDescription(pkg.description);
    setEditPrice(pkg.pricePerPerson);
    setEditMinGuests(String(pkg.minimumGuestCount));
    setEditCategoryId(pkg.categoryId);
    setEditAdditional(pkg.additionalInformation ?? "");
    setEditImagesText(pkg.images.join("\n"));
    setEditMenuItems(toDraftMenuItems(pkg));
    setEditFeatured(pkg.isFeatured === true);
    setEditVisibility(pkg.visibility);
  }

  function closeEdit() {
    setEdit(null);
  }

  function addEditMenuItem() {
    setEditMenuItems((items) =>
      items.length >= 100
        ? items
        : [
            ...items,
            {
              key: `admin-draft-${Date.now()}-${items.length}`,
              name: "",
              foodCategory: "",
              description: "",
              imageUrl: "",
              price: "",
            },
          ],
    );
  }

  function updateEditMenuItem(
    key: string,
    field: "name" | "foodCategory" | "description" | "imageUrl" | "price",
    value: string,
  ) {
    setEditMenuItems((items) =>
      items.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    );
  }

  function removeEditMenuItem(key: string) {
    setEditMenuItems((items) => items.filter((item) => item.key !== key));
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edit) return;
    const price = editPrice.trim();
    const minGuests = Number(editMinGuests);
    if (!price) {
      showToast({ tone: "error", title: "Price is required" });
      return;
    }
    if (!Number.isInteger(minGuests) || minGuests < 1) {
      showToast({ tone: "error", title: "Minimum guests must be a positive whole number" });
      return;
    }

    const imageLines = editImagesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (imageLines.length === 0 || imageLines.length > 12) {
      showToast({
        tone: "error",
        title: "Add between 1 and 12 package image URLs",
      });
      return;
    }
    const normalizedImages = imageLines.map(normalizeHttpUrl);
    const invalidImageIndex = normalizedImages.findIndex((url) => url === null);
    if (invalidImageIndex >= 0) {
      showToast({
        tone: "error",
        title: "Invalid package image URL",
        description: `Image URL ${invalidImageIndex + 1} must be a valid HTTP or HTTPS URL.`,
      });
      return;
    }
    const images = normalizedImages as string[];

    const menuPayload = editMenuItems.map((item) => ({
      ...(item.menuItemId ? { menuItemId: item.menuItemId } : {}),
      name: item.name.trim(),
      foodCategory: item.foodCategory.trim(),
      description: item.description.trim(),
      ...(item.imageUrl.trim() ? { imageUrl: item.imageUrl.trim() } : {}),
      price: item.price.trim(),
    }));
    if (menuPayload.length === 0 || menuPayload.length > 100) {
      showToast({
        tone: "error",
        title: "Add between 1 and 100 menu items",
      });
      return;
    }
    const invalidMenuIndex = menuPayload.findIndex(
      (item) => !item.name || !item.description || !item.foodCategory,
    );
    if (invalidMenuIndex >= 0) {
      showToast({
        tone: "error",
        title: `Menu item ${invalidMenuIndex + 1} is incomplete`,
        description: "Each menu item requires a name, description, and food category.",
      });
      return;
    }
    const invalidMenuImageIndex = menuPayload.findIndex(
      (item) => item.imageUrl !== undefined && normalizeHttpUrl(item.imageUrl) === null,
    );
    if (invalidMenuImageIndex >= 0) {
      showToast({
        tone: "error",
        title: "Invalid menu item image URL",
        description: `Menu item ${invalidMenuImageIndex + 1} image URL must be a valid HTTP or HTTPS URL.`,
      });
      return;
    }
    const normalizedMenuPayload = menuPayload.map((item) => ({
      ...item,
      ...(item.imageUrl !== undefined
        ? { imageUrl: normalizeHttpUrl(item.imageUrl) ?? item.imageUrl }
        : {}),
    }));
    const invalidMenuPriceIndex = menuPayload.findIndex(
      (item) =>
        item.price !== "" &&
        (!/^\d{1,12}(?:\.\d{1,4})?$/.test(item.price) || Number(item.price) <= 0),
    );
    if (invalidMenuPriceIndex >= 0) {
      showToast({
        tone: "error",
        title: "Invalid menu item price",
        description: `Menu item ${invalidMenuPriceIndex + 1} price must be a positive decimal with at most 4 decimal places, or left blank.`,
      });
      return;
    }

    const currentImages = edit.images;
    const imagesChanged =
      images.length !== currentImages.length ||
      images.some((url, index) => url !== currentImages[index]);
    const currentMenuItems = edit.menuItems;
    const menuItemsChanged =
      normalizedMenuPayload.length !== currentMenuItems.length ||
      normalizedMenuPayload.some((item, index) => {
        const current = currentMenuItems[index];
        if (!current) return true;
        return (
          (item.menuItemId ?? "") !== current.menuItemId ||
          item.name !== current.name ||
          item.foodCategory !== current.foodCategory ||
          item.description !== current.description ||
          (item.imageUrl ?? "") !== (current.imageUrl ?? "") ||
          item.price !== (current.price ?? "")
        );
      });

    const currentAdditional = edit.additionalInformation ?? "";
    const nextAdditional = editAdditional.trim();

    const input: Record<string, unknown> = {};
    if (editName.trim() !== edit.name) input.name = editName.trim();
    if (editShort.trim() !== edit.shortDescription) input.shortDescription = editShort.trim();
    if (editDescription.trim() !== edit.description) input.description = editDescription.trim();
    if (price !== edit.pricePerPerson) input.pricePerPerson = price;
    if (minGuests !== edit.minimumGuestCount) input.minimumGuestCount = minGuests;
    if (editCategoryId !== edit.categoryId) input.categoryId = editCategoryId;
    if (nextAdditional !== currentAdditional) input.additionalInformation = nextAdditional;
    if (imagesChanged) input.images = images;
    if (menuItemsChanged) input.menuItems = normalizedMenuPayload;
    if (editFeatured !== (edit.isFeatured === true)) input.isFeatured = editFeatured;
    if (editVisibility !== edit.visibility) input.visibility = editVisibility;

    if (Object.keys(input).length === 0) {
      showToast({ tone: "info", title: "No changes to save" });
      return;
    }

    setBusyId(edit.id);
    const result = await updateAdminPackage(edit.id, input);
    setBusyId(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Could not update package", description: describeApiError(result) });
      return;
    }
    showToast({
      tone: "success",
      title: "Package updated",
      description: `Updated: ${result.data.updatedFields.join(", ")}.`,
    });
    closeEdit();
    await packages.reload();
  }

  async function handleSetVisibility(pkg: PackageDto, next: PackageVisibility) {
    setBusyId(pkg.id);
    const result = await updateAdminPackage(pkg.id, { visibility: next });
    setBusyId(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Visibility could not be updated",
        description: describeApiError(result),
      });
      return;
    }
    showToast({
      tone: "success",
      title: next === "Hidden" ? "Package hidden" : "Package visible",
      description:
        next === "Hidden"
          ? "The package is removed from public listings and cannot receive new bookings. Existing bookings are unchanged."
          : "The package is publicly discoverable again and may accept bookings when its Manager availability allows it.",
    });
    setSelected((current) =>
      current?.id === pkg.id ? { ...current, visibility: next } : current,
    );
    setEdit((current) =>
      current?.id === pkg.id ? { ...current, visibility: next } : current,
    );
    if (edit?.id === pkg.id) setEditVisibility(next);
    await packages.reload();
  }

  async function handleDelete(packageId: string) {
    setBusyId(packageId);
    const result = await deleteAdminPackage(packageId);
    setBusyId(null);
    if (!result.ok) {
      showToast({
        tone: "error",
        title: "Could not remove package",
        description: describeApiError(result),
      });
      return;
    }
    showToast({ tone: "success", title: "Package removed" });
    if (selected?.id === packageId) setSelected(null);
    if (edit?.id === packageId) setEdit(null);
    const currentRows = packages.data ?? [];
    if (currentRows.length <= 1 && page > 1) {
      setPage((current) => Math.max(1, current - 1));
    } else {
      await packages.reload();
    }
  }

  const rows = packages.data ?? [];
  const loadError = packages.error ?? categories.error ?? managers.error;
  const loading = packages.loading;
  const pagination = packages.meta?.pagination ?? null;
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 0;
  const total = pagination?.total ?? rows.length;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Package oversight"
        title="Packages across the platform."
        description="Admin package oversight backed by live catalog data. You can review package details, update supported fields, control Admin visibility, and remove packages that have no historical bookings. Manager-controlled availability is shown read-only."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="package-filters-title">
        <h2 id="package-filters-title" className="text-base font-bold text-ink">
          Search and filters
        </h2>
        <form onSubmit={applyFilters} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <label htmlFor="admin-package-search" className="field-label">Search</label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="admin-package-search"
                type="search"
                className="field-input pl-10"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder="Package name or description"
                maxLength={160}
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-package-category" className="field-label">Category</label>
            <select
              id="admin-package-category"
              className="field-input"
              value={draftCategoryId}
              onChange={(e) => setDraftCategoryId(e.target.value)}
            >
              <option value="">All categories</option>
              {(categories.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-package-manager" className="field-label">Catering manager</label>
            <select
              id="admin-package-manager"
              className="field-input"
              value={draftManagerId}
              onChange={(e) => setDraftManagerId(e.target.value)}
            >
              <option value="">All managers</option>
              {(managers.data ?? []).map((m) => (
                <option key={m.id} value={m.id}>{displayUser(m, m.id)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-package-min-price" className="field-label">Minimum price per person</label>
            <input
              id="admin-package-min-price"
              type="number"
              min={0}
              step="any"
              className="field-input"
              value={draftMinPrice}
              onChange={(e) => setDraftMinPrice(e.target.value)}
              placeholder="BDT"
            />
          </div>
          <div>
            <label htmlFor="admin-package-max-price" className="field-label">Maximum price per person</label>
            <input
              id="admin-package-max-price"
              type="number"
              min={0}
              step="any"
              className="field-input"
              value={draftMaxPrice}
              onChange={(e) => setDraftMaxPrice(e.target.value)}
              placeholder="BDT"
            />
          </div>
          <div className="flex min-h-[2.75rem] flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-3 xl:col-span-5">
            <button type="submit" className="btn-primary w-fit">Apply</button>
            <button
              type="button"
              className="btn-secondary w-fit"
              onClick={resetFilters}
              disabled={
                !filters.search &&
                !filters.categoryId &&
                !filters.managerId &&
                !filters.minPrice &&
                !filters.maxPrice &&
                !draftSearch &&
                !draftCategoryId &&
                !draftManagerId &&
                !draftMinPrice &&
                !draftMaxPrice
              }
            >
              Reset
            </button>
          </div>
        </form>
        {validationMessage ? (
          <p className="field-error mt-3" role="alert">
            {validationMessage}
          </p>
        ) : null}
        <p className="field-hint mt-3">
          Filters use the Admin packages API (search, category, manager, and price range). Hidden
          packages remain visible in this Admin list so they can be shown again or inspected.
        </p>
      </section>

      {edit && (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-package-edit-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="admin-package-edit-title" className="text-base font-bold text-ink">
                Update package
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Editing <span className="font-semibold text-ink">{edit.name}</span> ({edit.id}). Only supported API fields are changed.
              </p>
            </div>
            <button type="button" className="btn-secondary w-fit" onClick={closeEdit}>Cancel</button>
          </div>
          <form onSubmit={handleUpdate} className="mt-5 grid gap-4 sm:grid-cols-2">
            <FormField id="edit-package-name" label="Package name">
              <input id="edit-package-name" className="field-input" maxLength={200} required value={editName} onChange={(e) => setEditName(e.target.value)} />
            </FormField>
            <FormField id="edit-package-category" label="Category">
              <select id="edit-package-category" className="field-input" required value={editCategoryId} onChange={(e) => setEditCategoryId(e.target.value)}>
                <option value="" disabled>Select a category</option>
                {(categories.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="edit-package-short" label="Short description">
                <input id="edit-package-short" className="field-input" maxLength={500} required value={editShort} onChange={(e) => setEditShort(e.target.value)} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField id="edit-package-description" label="Description">
                <textarea id="edit-package-description" className="field-input min-h-[7rem]" maxLength={5000} required value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
              </FormField>
            </div>
            <FormField id="edit-package-price" label="Price per person (BDT)" hint="Decimal value; existing booking snapshots remain unchanged.">
              <input id="edit-package-price" className="field-input" inputMode="decimal" required value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
            </FormField>
            <FormField id="edit-package-min-guests" label="Minimum guest count">
              <input id="edit-package-min-guests" className="field-input" type="number" min={1} max={100000} required value={editMinGuests} onChange={(e) => setEditMinGuests(e.target.value)} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField
                id="edit-package-additional"
                label="Additional information"
                hint="Optional. Leave blank to remove existing additional information."
              >
                <textarea
                  id="edit-package-additional"
                  className="field-input min-h-[5rem]"
                  maxLength={5000}
                  value={editAdditional}
                  onChange={(e) => setEditAdditional(e.target.value)}
                />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField
                id="edit-package-images"
                label="Image URLs (one per line)"
                hint="1 to 12 valid HTTP or HTTPS URLs. Catalog display only; existing booking pricing snapshots remain immutable."
              >
                <textarea
                  id="edit-package-images"
                  className="field-input min-h-[6rem]"
                  value={editImagesText}
                  disabled={busyId === edit.id}
                  placeholder="https://example.com/catering-1.jpg"
                  onChange={(e) => setEditImagesText(e.target.value)}
                />
              </FormField>
            </div>
            <div className="sm:col-span-2 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="field-label">Menu items</p>
                  <p className="field-hint mt-1">
                    Embedded menu items (1 to 100). Item prices are informational only and never
                    change the fixed package price per person or historical booking snapshots.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary w-fit"
                  disabled={busyId === edit.id || editMenuItems.length >= 100}
                  onClick={addEditMenuItem}
                >
                  Add menu item
                </button>
              </div>
              {editMenuItems.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No menu items. Add at least one menu item before saving.
                </p>
              ) : (
                <ul className="space-y-3">
                  {editMenuItems.map((item, index) => (
                    <li
                      key={item.key}
                      className="rounded-xl border border-line bg-[#F8F1E5] p-4"
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
                          Menu item {index + 1}
                        </span>
                        <button
                          type="button"
                          className="text-xs font-semibold text-[#DE6F6F] hover:underline"
                          disabled={busyId === edit.id}
                          onClick={() => removeEditMenuItem(item.key)}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <FormField id={`edit-menu-name-${item.key}`} label="Name">
                          <input
                            id={`edit-menu-name-${item.key}`}
                            className="field-input"
                            maxLength={200}
                            value={item.name}
                            disabled={busyId === edit.id}
                            onChange={(e) =>
                              updateEditMenuItem(item.key, "name", e.target.value)
                            }
                          />
                        </FormField>
                        <FormField id={`edit-menu-category-${item.key}`} label="Food category">
                          <input
                            id={`edit-menu-category-${item.key}`}
                            className="field-input"
                            maxLength={120}
                            value={item.foodCategory}
                            disabled={busyId === edit.id}
                            onChange={(e) =>
                              updateEditMenuItem(item.key, "foodCategory", e.target.value)
                            }
                          />
                        </FormField>
                        <FormField id={`edit-menu-description-${item.key}`} label="Description">
                          <input
                            id={`edit-menu-description-${item.key}`}
                            className="field-input"
                            maxLength={1000}
                            value={item.description}
                            disabled={busyId === edit.id}
                            onChange={(e) =>
                              updateEditMenuItem(item.key, "description", e.target.value)
                            }
                          />
                        </FormField>
                        <FormField
                          id={`edit-menu-image-${item.key}`}
                          label="Image URL (optional)"
                        >
                          <input
                            id={`edit-menu-image-${item.key}`}
                            type="url"
                            className="field-input"
                            maxLength={1000}
                            value={item.imageUrl}
                            disabled={busyId === edit.id}
                            onChange={(e) =>
                              updateEditMenuItem(item.key, "imageUrl", e.target.value)
                            }
                          />
                        </FormField>
                        <FormField
                          id={`edit-menu-price-${item.key}`}
                          label="Item price (BDT, informational)"
                          hint="Optional. Does not affect package price per person."
                        >
                          <input
                            id={`edit-menu-price-${item.key}`}
                            type="number"
                            min={0}
                            step="any"
                            className="field-input"
                            value={item.price}
                            disabled={busyId === edit.id}
                            onChange={(e) =>
                              updateEditMenuItem(item.key, "price", e.target.value)
                            }
                          />
                        </FormField>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-start gap-3 text-sm text-ink">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                />
                <span>
                  <span className="font-semibold">Featured</span>
                  <span className="block text-ink-muted">Controls the package&apos;s featured marker. Hidden or unavailable packages are excluded from public featured results.</span>
                </span>
              </label>
            </div>
            <FormField
              id="edit-package-visibility"
              label="Visibility"
              hint="Hidden packages are removed from public listings, search, featured results, and new booking requests. Existing bookings remain accessible."
            >
              <select
                id="edit-package-visibility"
                className="field-input"
                value={editVisibility}
                onChange={(e) => setEditVisibility(e.target.value as PackageVisibility)}
              >
                <option value="Visible">Visible — publicly discoverable and bookable when available</option>
                <option value="Hidden">Hidden — not publicly discoverable or bookable</option>
              </select>
            </FormField>
            <div className="rounded-xl border border-line bg-[#F8F1E5] px-4 py-3 text-sm text-ink-muted">
              <span className="font-semibold text-ink">Manager availability (read-only):</span>{" "}
              <StatusBadge label={edit.availabilityStatus} />
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" className="btn-primary w-fit" disabled={busyId === edit.id}>
                {busyId === edit.id ? "Saving..." : "Save changes"}
              </button>
              <button type="button" className="btn-secondary w-fit" onClick={closeEdit}>Cancel</button>
            </div>
          </form>
          <p className="field-hint mt-4">
            Images and menu items are validated by the existing Admin package API. Changes update
            the live catalog only; existing booking pricing snapshots remain immutable.
          </p>
        </section>
      )}

      {selected && !edit && (
        <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-package-details-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="admin-package-details-title" className="text-base font-bold text-ink">
                Package details
              </h2>
              <p className="mt-1 text-sm text-ink-muted">{selected.name} ({selected.id})</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary w-fit" onClick={() => openEdit(selected)}>Edit</button>
              <button type="button" className="btn-secondary w-fit" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Manager</dt>
              <dd className="mt-1 text-sm text-ink">{displayUser(managerById.get(selected.managerId), selected.managerId)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Category</dt>
              <dd className="mt-1 text-sm text-ink">{categoryById.get(selected.categoryId)?.name ?? selected.categoryId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Price / minimum guests</dt>
              <dd className="mt-1 text-sm text-ink">{displayMoney(selected.pricePerPerson)} / {selected.minimumGuestCount} guests</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Featured</dt>
              <dd className="mt-1"><StatusBadge label={selected.isFeatured ? "Featured" : "Not featured"} tone={selected.isFeatured ? "success" : "neutral"} /></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Manager availability</dt>
              <dd className="mt-1"><StatusBadge label={selected.availabilityStatus} /></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Admin visibility</dt>
              <dd className="mt-1"><StatusBadge label={selected.visibility} /></dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Created / updated</dt>
              <dd className="mt-1 text-sm text-ink">{selected.createdAt.slice(0, 10)} / {selected.updatedAt.slice(0, 10)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Images / menu items</dt>
              <dd className="mt-1 text-sm text-ink">{selected.images.length} images, {selected.menuItems.length} menu items</dd>
            </div>
          </dl>
          <div className="mt-5 space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Short description</p>
              <p className="mt-1 text-sm leading-7 text-ink">{selected.shortDescription}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-7 text-ink">{selected.description}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Additional information</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-7 text-ink">{selected.additionalInformation || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Package images</p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {resolvePackageImages(selected.id, selected.images).map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-[#F2EADA]"
                  >
                    <Image
                      src={src}
                      alt={`${selected.name} package image ${index + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, 240px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Menu items</p>
              {selected.menuItems.length === 0 ? (
                <p className="mt-1 text-sm text-ink-muted">No menu items.</p>
              ) : (
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {selected.menuItems.map((item) => (
                    <li key={item.menuItemId} className="rounded-lg border border-line bg-[#F8F1E5] px-3 py-2 text-sm">
                      <p className="font-medium text-ink">{item.name}</p>
                      <p className="text-xs text-ink-muted">{item.foodCategory}{item.description ? ` - ${item.description}` : ""}</p>
                      {item.price ? (
                        <p className="mt-1 text-xs text-ink-muted">
                          Informational item price: {formatBdt(Number(item.price) || 0)}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="admin-packages-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="admin-packages-title" className="font-serif text-2xl text-ink">
            Packages ({total})
          </h2>
          <button type="button" className="btn-secondary w-fit" onClick={() => void packages.reload()}>
            Refresh
          </button>
        </div>

        {loading ? (
          <DashboardLoading label="Loading packages..." />
        ) : loadError ? (
          <DashboardError
            message={loadError}
            onRetry={() => {
              void packages.reload();
              void categories.reload();
              void managers.reload();
            }}
          />
        ) : (
          <DataTable
            caption="Platform packages (live API data)"
            getRowKey={(pkg) => pkg.id}
            rows={rows}
            empty="No packages match the current filters."
            columns={[
              {
                key: "package",
                header: "Package",
                render: (pkg) => (
                  <div>
                    <p className="font-semibold">{pkg.name}</p>
                    <p className="text-xs text-ink-muted">
                      {(categoryById.get(pkg.categoryId)?.name ?? "Unknown category")} · {pkg.id}
                    </p>
                  </div>
                ),
              },
              {
                key: "manager",
                header: "Catering manager",
                render: (pkg) => displayUser(managerById.get(pkg.managerId), pkg.managerId),
              },
              { key: "price", header: "Price per person", render: (pkg) => displayMoney(pkg.pricePerPerson) },
              { key: "minGuests", header: "Min. guests", render: (pkg) => pkg.minimumGuestCount },
              {
                key: "featured",
                header: "Featured",
                render: (pkg) => <StatusBadge label={pkg.isFeatured ? "Featured" : "No"} tone={pkg.isFeatured ? "success" : "neutral"} />,
              },
              {
                key: "availability",
                header: "Availability",
                render: (pkg) => <StatusBadge label={pkg.availabilityStatus} />,
              },
              {
                key: "visibility",
                header: "Visibility",
                render: (pkg) => <StatusBadge label={pkg.visibility} />,
              },
              {
                key: "updated",
                header: "Updated",
                render: (pkg) => pkg.updatedAt.slice(0, 10),
              },
              {
                key: "actions",
                header: "Actions",
                render: (pkg) => (
                  <div className="flex flex-wrap items-start gap-2">
                    <button
                      type="button"
                      className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                      onClick={() => { setEdit(null); setSelected(pkg); }}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                      onClick={() => openEdit(pkg)}
                    >
                      Edit
                    </button>
                    <ConfirmationDialog
                      triggerLabel={pkg.visibility === "Hidden" ? "Show" : "Hide"}
                      title={
                        pkg.visibility === "Hidden"
                          ? `Show package ${pkg.name}?`
                          : `Hide package ${pkg.name}?`
                      }
                      description={
                        pkg.visibility === "Hidden"
                          ? "Showing makes the package publicly discoverable again; Manager availability still controls whether new bookings are accepted."
                          : "Hiding removes the package from public listings, search, featured results, and new bookings. Existing bookings and history remain unchanged."
                      }
                      confirmLabel={pkg.visibility === "Hidden" ? "Confirm show" : "Confirm hide"}
                      busy={busyId === pkg.id}
                      onConfirm={() =>
                        handleSetVisibility(
                          pkg,
                          pkg.visibility === "Hidden" ? "Visible" : "Hidden",
                        )
                      }
                    />
                    <ConfirmationDialog
                      triggerLabel="Remove"
                      title={`Remove package ${pkg.name}?`}
                      description="This removes the package only when no historical bookings reference it. If bookings exist, the backend will block deletion to preserve history."
                      confirmLabel="Confirm removal"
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
            {loading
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
              disabled={loading || currentPage <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPage((current) => current + 1)}
              disabled={loading || currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
        <p className="field-hint">
          Admin package creation is not exposed by the current API. Removal is blocked when historical bookings reference a package. Visibility is Admin-controlled; availability is Manager-controlled and shown read-only here.
        </p>
      </section>
    </div>
  );
}
