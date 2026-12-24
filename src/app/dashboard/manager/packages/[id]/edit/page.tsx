"use client";

import type { Metadata } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PackageEditor } from "@/components/dashboard/package-editor";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import type { PackageDto } from "@/lib/domain-types";
import {
  deleteManagerPackage,
  getManagerPackageById,
} from "@/lib/manager-client";
import { useApiResource } from "@/lib/use-api-resource";

export const metadata: Metadata = {
  title: "Edit Package",
  description: "Edit or safely delete a catering package.",
};

export default function ManagerEditPackagePage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { role } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const isManager = role === "Catering Manager";
  const [deleting, setDeleting] = useState(false);

  const resource = useApiResource<PackageDto>(
    async () => {
      const { id } = await params;
      return getManagerPackageById(id);
    },
    [],
    isManager,
  );

  if (!isManager) return <DashboardLoading label="Confirming your role..." />;
  if (resource.loading) return <DashboardLoading label="Loading package..." />;
  if (resource.error) {
    return <DashboardError message={resource.error} onRetry={() => void resource.reload()} />;
  }
  const pkg = resource.data;
  if (!pkg) return <DashboardError message="Package not found." />;

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteManagerPackage(pkg!.id);
    setDeleting(false);
    if (!result.ok) {
      showToast({ tone: "error", title: "Deletion blocked", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Package deleted" });
    router.push("/dashboard/manager/packages");
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Package management"
        title={`Edit ${pkg.name}`}
        description="Update package details and embedded menu items. Price changes apply only to future bookings; existing booking snapshots stay immutable."
        actions={
          <Link href="/dashboard/manager/packages" className="btn-secondary w-fit">
            Back to packages
          </Link>
        }
      />

      <PackageEditor mode="edit" packageId={pkg.id} initial={pkg} />

      <section
        className="surface-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
        aria-labelledby="delete-title"
      >
        <div className="max-w-2xl">
          <h2 id="delete-title" className="font-serif text-2xl text-ink">
            Deletion safeguard
          </h2>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            Deletion is blocked by the backend if any historical booking references this package.
            No cascade delete is performed.
          </p>
        </div>
        <ConfirmationDialog
          triggerLabel="Delete package"
          title={`Delete ${pkg.name}?`}
          description="This permanently removes the package when no bookings reference it. Historical booking records are preserved."
          confirmLabel="Confirm deletion"
          busy={deleting}
          onConfirm={handleDelete}
        />
      </section>
    </div>
  );
}
