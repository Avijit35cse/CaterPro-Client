"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError, getApi } from "@/lib/api-client";
import type { PublicCategory } from "@/lib/catalog-client";
import type { PackageDto } from "@/lib/domain-types";
import {
  createManagerPackage,
  updateManagerPackage,
  type ManagerPackageInput,
} from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

type DraftMenuItem = {
  readonly key: string;
  readonly menuItemId?: string;
  name: string;
  foodCategory: string;
  description: string;
  imageUrl: string;
};

type PackageEditorProps = {
  readonly mode: "new" | "edit";
  readonly packageId?: string;
  readonly initial?: PackageDto;
};

function toDraftItems(pkg?: PackageDto): DraftMenuItem[] {
  if (!pkg) return [];
  return pkg.menuItems.map((item, index) => ({
    key: item.menuItemId || `existing-${index}`,
    ...(item.menuItemId ? { menuItemId: item.menuItemId } : {}),
    name: item.name,
    foodCategory: item.foodCategory,
    description: item.description ?? "",
    imageUrl: item.imageUrl ?? "",
  }));
}

export function PackageEditor({ mode, packageId, initial }: PackageEditorProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const categoriesResource = useApiResource(
    () => getApi<PublicCategory[]>("/api/v1/categories", { authenticated: false, query: { limit: 100 } }),
    [],
    true,
  );

  const [name, setName] = useState(initial?.name ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [imagesText, setImagesText] = useState(initial?.images.join("\n") ?? "");
  const [pricePerPerson, setPricePerPerson] = useState(initial?.pricePerPerson ?? "");
  const [minimumGuestCount, setMinimumGuestCount] = useState(
    initial ? String(initial.minimumGuestCount) : "",
  );
  const [additionalInformation, setAdditionalInformation] = useState(
    initial?.additionalInformation ?? "",
  );
  const [menuItems, setMenuItems] = useState<DraftMenuItem[]>(toDraftItems(initial));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (categoriesResource.loading && !categoriesResource.data) {
    return <DashboardLoading label="Loading categories..." />;
  }
  if (categoriesResource.error) {
    return <DashboardError message={categoriesResource.error} onRetry={() => void categoriesResource.reload()} />;
  }
  const categories = categoriesResource.data ?? [];

  function addMenuItem() {
    setMenuItems((items) => [
      ...items,
      {
        key: `draft-${Date.now()}-${items.length}`,
        name: "",
        foodCategory: "",
        description: "",
        imageUrl: "",
      },
    ]);
  }

  function updateMenuItem(key: string, field: "name" | "foodCategory" | "description" | "imageUrl", value: string) {
    setMenuItems((items) =>
      items.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    );
  }

  function removeMenuItem(key: string) {
    setMenuItems((items) => items.filter((item) => item.key !== key));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const images = imagesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const trimmedName = name.trim();
    const trimmedShortDescription = shortDescription.trim();
    const trimmedDescription = description.trim();
    const trimmedPrice = pricePerPerson.trim();
    const trimmedMinGuests = minimumGuestCount.trim();
    const menuPayload = menuItems.map((item) => ({
      ...(item.menuItemId ? { menuItemId: item.menuItemId } : {}),
      name: item.name.trim(),
      foodCategory: item.foodCategory.trim(),
      ...(item.description.trim() ? { description: item.description.trim() } : {}),
      ...(item.imageUrl.trim() ? { imageUrl: item.imageUrl.trim() } : {}),
    }));

    if (
      !trimmedName ||
      !trimmedShortDescription ||
      !trimmedDescription ||
      !categoryId ||
      images.length === 0 ||
      !trimmedPrice ||
      !trimmedMinGuests ||
      menuPayload.length === 0
    ) {
      setFormError("Complete all required fields and add at least one image and menu item.");
      return;
    }
    if (!/^\d{1,12}(?:\.\d{1,4})?$/.test(trimmedPrice) || Number(trimmedPrice) <= 0) {
      setFormError("Price per person must be a positive decimal with at most 4 decimal places.");
      return;
    }
    if (!/^\d+$/.test(trimmedMinGuests)) {
      setFormError("Minimum guest count must be a positive whole number.");
      return;
    }
    const minimumGuestCountValue = Number(trimmedMinGuests);
    if (
      !Number.isSafeInteger(minimumGuestCountValue) ||
      minimumGuestCountValue < 1 ||
      minimumGuestCountValue > 100000
    ) {
      setFormError("Minimum guest count must be between 1 and 100000.");
      return;
    }
    const invalidMenuIndex = menuPayload.findIndex(
      (item) => !item.name || !item.foodCategory,
    );
    if (invalidMenuIndex >= 0) {
      setFormError(
        `Menu item ${invalidMenuIndex + 1} requires a name and food category.`,
      );
      return;
    }
    if (mode === "edit" && initial?.additionalInformation && !additionalInformation.trim()) {
      setFormError(
        "Additional information cannot be cleared: enter replacement text or keep the current value.",
      );
      return;
    }

    const payload: ManagerPackageInput = {
      categoryId,
      name: trimmedName,
      shortDescription: trimmedShortDescription,
      description: trimmedDescription,
      images,
      pricePerPerson: trimmedPrice,
      minimumGuestCount: minimumGuestCountValue,
      menuItems: menuPayload,
      ...(additionalInformation.trim()
        ? { additionalInformation: additionalInformation.trim() }
        : {}),
    };

    setSaving(true);
    const result =
      mode === "new"
        ? await createManagerPackage(payload)
        : await updateManagerPackage(packageId!, payload);
    setSaving(false);

    if (!result.ok) {
      const message = describeApiError(result);
      setFormError(message);
      showToast({ tone: "error", title: "Package could not be saved", description: message });
      return;
    }

    showToast({
      tone: "success",
      title: mode === "new" ? "Package created" : "Package updated",
      description: "Price changes apply only to future bookings; existing snapshots stay immutable.",
    });
    router.push("/dashboard/manager/packages");
  }

  return (
    <form className="space-y-8" noValidate onSubmit={handleSubmit}>
      <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="package-basics-title">
        <div>
          <h2 id="package-basics-title" className="font-serif text-2xl text-ink">
            Package details
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Stored under your authenticated Catering Manager account. Visibility and availability
            fields are PENDING and are not invented here.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField id="pkg-name" label="Package name">
              <input
                id="pkg-name"
                className="field-input"
                value={name}
                disabled={saving}
                onChange={(e) => setName(e.target.value)}
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField id="pkg-short-description" label="Short description">
              <textarea
                id="pkg-short-description"
                rows={2}
                className="field-input"
                value={shortDescription}
                disabled={saving}
                onChange={(e) => setShortDescription(e.target.value)}
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField id="pkg-description" label="Full description">
              <textarea
                id="pkg-description"
                rows={4}
                className="field-input"
                value={description}
                disabled={saving}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormField>
          </div>

          <FormField id="pkg-category" label="Category">
            <select
              id="pkg-category"
              className="field-input"
              value={categoryId}
              disabled={saving}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categories.length === 0 ? (
              <p className="field-hint">
                No categories are available yet. An Admin must create a category first.
              </p>
            ) : null}
          </FormField>

          <FormField id="pkg-price" label="Fixed price per person (BDT)">
            <input
              id="pkg-price"
              type="number"
              min={0}
              step="any"
              className="field-input"
              value={pricePerPerson}
              disabled={saving}
              onChange={(e) => setPricePerPerson(e.target.value)}
            />
          </FormField>

          <FormField id="pkg-min-guests" label="Minimum guest count">
            <input
              id="pkg-min-guests"
              type="number"
              min={1}
              className="field-input"
              value={minimumGuestCount}
              disabled={saving}
              onChange={(e) => setMinimumGuestCount(e.target.value)}
            />
          </FormField>

          <FormField id="pkg-images" label="Image URLs (one per line)">
            <textarea
              id="pkg-images"
              rows={3}
              className="field-input"
              value={imagesText}
              disabled={saving}
              placeholder="https://example.com/catering-1.jpg"
              onChange={(e) => setImagesText(e.target.value)}
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField
              id="pkg-additional"
              label="Additional information (optional)"
              hint="Existing text can be replaced, but cannot be cleared to blank."
            >
              <textarea
                id="pkg-additional"
                rows={3}
                className="field-input"
                value={additionalInformation}
                disabled={saving}
                onChange={(e) => setAdditionalInformation(e.target.value)}
              />
            </FormField>
          </div>
        </div>
      </section>

      <section className="surface-card space-y-5 p-6 sm:p-8" aria-labelledby="menu-items-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="menu-items-title" className="font-serif text-2xl text-ink">
              Embedded menu items
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Menu items are stored inside the package document; there is no separate menu API.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            disabled={saving || menuItems.length >= 100}
            onClick={addMenuItem}
          >
            Add menu item
          </button>
        </div>

        {menuItems.length === 0 ? (
          <p className="text-sm text-ink-muted">No menu items added yet.</p>
        ) : (
          <ul className="space-y-4">
            {menuItems.map((item, index) => (
              <li key={item.key} className="rounded-xl border border-line bg-paper/60 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
                    Menu item {index + 1}
                  </span>
                  <button
                    type="button"
                    className="text-xs font-semibold text-[#a33f34] hover:underline"
                    disabled={saving}
                    onClick={() => removeMenuItem(item.key)}
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField id={`menu-name-${item.key}`} label="Name">
                    <input
                      id={`menu-name-${item.key}`}
                      className="field-input"
                      value={item.name}
                      disabled={saving}
                      onChange={(e) => updateMenuItem(item.key, "name", e.target.value)}
                    />
                  </FormField>
                  <FormField id={`menu-category-${item.key}`} label="Food category">
                    <input
                      id={`menu-category-${item.key}`}
                      className="field-input"
                      value={item.foodCategory}
                      disabled={saving}
                      onChange={(e) => updateMenuItem(item.key, "foodCategory", e.target.value)}
                    />
                  </FormField>
                  <FormField id={`menu-description-${item.key}`} label="Description (optional)">
                    <input
                      id={`menu-description-${item.key}`}
                      className="field-input"
                      value={item.description}
                      disabled={saving}
                      onChange={(e) => updateMenuItem(item.key, "description", e.target.value)}
                    />
                  </FormField>
                  <FormField id={`menu-image-${item.key}`} label="Image URL (optional)">
                    <input
                      id={`menu-image-${item.key}`}
                      type="url"
                      className="field-input"
                      value={item.imageUrl}
                      disabled={saving}
                      onChange={(e) => updateMenuItem(item.key, "imageUrl", e.target.value)}
                    />
                  </FormField>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="space-y-4">
        <button type="submit" className="btn-primary w-fit" disabled={saving}>
          {saving && <SpinnerIcon className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : mode === "new" ? "Create package" : "Save changes"}
        </button>
        {formError && (
          <div className="status-note flex gap-3" role="alert">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#a33f34]" />
            <p>{formError}</p>
          </div>
        )}
      </div>
    </form>
  );
}
