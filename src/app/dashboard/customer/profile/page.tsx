import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { InfoIcon } from "@/components/ui/icons";
import { getCustomerProfile, requestManagerAccess, updateCustomerProfile } from "@/lib/customer-client";
import { ManagerAccessRequestButton } from "@/components/dashboard/manager-access-request-button";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Customer profile management.",
};

export default function CustomerProfilePage() {
  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="My profile"
        title="Customer account information."
        description="Update your permitted personal profile fields. Role and authentication details are not self-editable."
      />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <ProfileForm
          role="Customer"
          load={getCustomerProfile}
          save={updateCustomerProfile}
        />

        <aside className="space-y-6">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="role-context-title">
            <h2 id="role-context-title" className="font-serif text-2xl text-ink">
              Role context
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-line pb-4">
                <dt className="text-ink-muted">Current role</dt>
                <dd className="font-semibold text-ink">Customer</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Role changes</dt>
                <dd className="font-semibold text-ink">Not self-editable</dd>
              </div>
            </dl>
            <p className="field-hint mt-5">
              Catering Manager access begins with a Customer Manager-access request followed by
              Admin approval. Request form fields, documents, and approval criteria are PENDING
              and are not collected here.
            </p>
            <div className="mt-6">
              <ManagerAccessRequestButton onRequest={requestManagerAccess} />
            </div>
          </section>

          <div className="status-note flex gap-3" role="note">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <p>
              <strong>Backend-enforced ownership.</strong> Profile changes are validated and saved
              through the authenticated Customer API only.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
