import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { PackageEditor } from "@/components/dashboard/package-editor";

export const metadata: Metadata = {
  title: "New Package",
  description: "Create a fixed-price catering package.",
};

export default function ManagerNewPackagePage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Package creation"
        title="Create a fixed-price catering package."
        description="Enter package details and embedded menu items. The backend stores the package under your authenticated manager account."
      />
      <PackageEditor mode="new" />
    </div>
  );
}
