import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { InfoIcon } from "@/components/ui/icons";
import { getManagerProfile, updateManagerProfile } from "@/lib/manager-client";

export const metadata: Metadata = {
  title: "Business Profile",
  description: "Catering manager personal and business profile.",
};

export default function ManagerProfilePage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Business profile"
        title="Personal and business information."
        description="Update your permitted personal and business profile fields. Role, package pricing, and payment fields are excluded."
      />

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <ProfileForm
          role="Catering Manager"
          load={getManagerProfile}
          save={updateManagerProfile}
        />

        <aside className="status-note flex gap-3" role="note">
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p>
            <strong>Backend-enforced ownership.</strong> Manager profile fields are validated and
            saved through the authenticated Catering Manager API only.
          </p>
        </aside>
      </div>
    </div>
  );
}
