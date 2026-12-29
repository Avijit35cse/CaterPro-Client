"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { useToast } from "@/components/ui/toast-provider";
import { FormField } from "@/components/ui/form-field";
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
  uploadAdminCategoryImage,
} from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { CategoryDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

const CATEGORY_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const CATEGORY_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export default function AdminCategoriesClientPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageOrIcon, setImageOrIcon] = useState("");
  const [editing, setEditing] = useState<CategoryDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const categories = useApiResource<CategoryDto[]>(
    () => getAdminCategories({ limit: 100 }),
    [],
    isAdmin,
  );

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

  async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setImageUploadError(null);
    if (!CATEGORY_IMAGE_TYPES.has(file.type)) {
      const message = "Choose a JPEG, PNG, WebP, or GIF image.";
      setImageUploadError(message);
      showToast({ tone: "error", title: "Unsupported image", description: message });
      input.value = "";
      return;
    }
    if (file.size > CATEGORY_IMAGE_MAX_BYTES) {
      const message = "Image must be 5 MB or smaller.";
      setImageUploadError(message);
      showToast({ tone: "error", title: "Image too large", description: message });
      input.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const result = await uploadAdminCategoryImage(dataUrl);
      if (!result.ok) {
        const message = describeApiError(result);
        setImageUploadError(message);
        showToast({ tone: "error", title: "Could not upload image", description: message });
        return;
      }
      setImageOrIcon(result.data.url);
      showToast({
        tone: "success",
        title: "Image uploaded",
        description: "The ImgBB image URL has been added to the category field.",
      });
    } catch {
      const message = "Could not read the selected image file.";
      setImageUploadError(message);
      showToast({ tone: "error", title: "Could not upload image", description: message });
    } finally {
      setUploadingImage(false);
      input.value = "";
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const result = await createAdminCategory({
      name: name.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(imageOrIcon.trim() ? { imageOrIcon: imageOrIcon.trim() } : {}),
    });
    setBusy(false);
    if (!result.ok) {
      showToast({ tone: "error", title: "Could not create category", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Category created" });
    setName("");
    setDescription("");
    setImageOrIcon("");
    setImageUploadError(null);
    await categories.reload();
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    const result = await updateAdminCategory(editing.id, {
      ...(name.trim() ? { name: name.trim() } : {}),
      description: description.trim(),
      imageOrIcon: imageOrIcon.trim(),
    });
    setBusy(false);
    if (!result.ok) {
      showToast({ tone: "error", title: "Could not update category", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Category updated" });
    setEditing(null);
    setName("");
    setDescription("");
    setImageOrIcon("");
    setImageUploadError(null);
    await categories.reload();
  }

  async function handleDelete(categoryId: string) {
    setBusy(true);
    const result = await deleteAdminCategory(categoryId);
    setBusy(false);
    if (!result.ok) {
      showToast({ tone: "error", title: "Could not delete category", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Category deleted" });
    await categories.reload();
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Category management"
        title="Catering categories."
        description="Admin-only category CRUD. Categories referenced by packages cannot be deleted so historical package and booking records remain intact."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="category-form-title">
        <h2 id="category-form-title" className="text-base font-bold text-ink">
          {editing ? `Edit ${editing.name}` : "Create category"}
        </h2>
        <form
          onSubmit={editing ? handleUpdate : handleCreate}
          className="mt-5 grid gap-4 sm:grid-cols-2"
        >
          <FormField id="category-name" label="Name">
            <input
              id="category-name"
              type="text"
              className="field-input"
              maxLength={160}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormField>
          <FormField id="category-image" label="Image or icon URL" hint="Optional">
            <input
              id="category-image"
              type="text"
              className="field-input"
              maxLength={1000}
              value={imageOrIcon}
              onChange={(e) => setImageOrIcon(e.target.value)}
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormField
              id="category-image-upload"
              label="Upload image to ImgBB"
              hint="Optional. JPEG, PNG, WebP, or GIF up to 5 MB. The uploaded ImgBB URL is filled into the field above."
            >
              <input
                id="category-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="field-input"
                disabled={busy || uploadingImage}
                onChange={(e) => void handleImageFileChange(e)}
              />
            </FormField>
            {uploadingImage ? (
              <p className="field-hint mt-2" role="status">
                Uploading image to ImgBB...
              </p>
            ) : null}
            {imageUploadError ? (
              <p className="field-error mt-2" role="alert">
                {imageUploadError}
              </p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <FormField id="category-description" label="Description" hint="Optional">
              <textarea
                id="category-description"
                className="field-input min-h-[5rem]"
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" className="btn-primary w-fit" disabled={busy || uploadingImage}>
              {busy ? "Saving..." : uploadingImage ? "Uploading image..." : editing ? "Save changes" : "Create category"}
            </button>
            {editing && (
              <button
                type="button"
                className="btn-secondary w-fit"
                disabled={busy || uploadingImage}
                onClick={() => {
                  setEditing(null);
                  setName("");
                  setDescription("");
                  setImageOrIcon("");
                  setImageUploadError(null);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section aria-labelledby="categories-title" className="space-y-4">
        <h2 id="categories-title" className="font-serif text-2xl text-ink">
          Categories ({(categories.data ?? []).length})
        </h2>
        {categories.loading ? (
          <DashboardLoading label="Loading categories..." />
        ) : categories.error ? (
          <DashboardError message={categories.error} onRetry={() => void categories.reload()} />
        ) : (
          <DataTable
            caption="Platform category taxonomy"
            getRowKey={(category) => category.id}
            rows={categories.data ?? []}
            empty="No categories have been created."
            columns={[
              {
                key: "name",
                header: "Name",
                render: (c) => <span className="font-semibold">{c.name}</span>,
              },
              { key: "description", header: "Description", render: (c) => c.description ?? "—" },
              { key: "image", header: "Image / icon", render: (c) => c.imageOrIcon ?? "—" },
              {
                key: "edit",
                header: "Edit",
                render: (c) => (
                  <button
                    type="button"
                    className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                    onClick={() => {
                      setEditing(c);
                      setName(c.name);
                      setDescription(c.description ?? "");
                      setImageOrIcon(c.imageOrIcon ?? "");
                      setImageUploadError(null);
                    }}
                  >
                    Edit
                  </button>
                ),
              },
              {
                key: "delete",
                header: "Delete",
                render: (c) => (
                  <ConfirmationDialog
                    triggerLabel="Delete"
                    title={`Delete category ${c.name}?`}
                    description="Deletion is blocked when packages reference this category so historical records stay intact."
                    confirmLabel="Confirm deletion"
                    busy={busy}
                    onConfirm={() => handleDelete(c.id)}
                  />
                ),
              },
            ]}
          />
        )}
      </section>
    </div>
  );
}
