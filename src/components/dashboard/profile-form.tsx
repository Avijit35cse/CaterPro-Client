"use client";

import { useState, type FormEvent } from "react";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError, type ApiResult } from "@/lib/api-client";
import type { ProfileDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

type ProfileFormProps = {
  readonly role: "Customer" | "Catering Manager";
  readonly load: () => Promise<ApiResult<ProfileDto>>;
  readonly save: (body: Record<string, string>) => Promise<ApiResult<ProfileDto>>;
};

export function ProfileForm({ role, load, save }: ProfileFormProps) {
  const resource = useApiResource<ProfileDto>(load, [role], true);

  if (resource.loading && !resource.data) {
    return <DashboardLoading label="Loading your profile..." />;
  }
  if (resource.error) {
    return <DashboardError message={resource.error} onRetry={() => void resource.reload()} />;
  }
  if (!resource.data) {
    return <DashboardError message="Profile not found." onRetry={() => void resource.reload()} />;
  }

  return (
    <ProfileFields
      key={resource.data.id}
      role={role}
      profile={resource.data}
      save={save}
      onSaved={() => void resource.reload()}
    />
  );
}

function ProfileFields({
  role,
  profile,
  save,
  onSaved,
}: {
  readonly role: "Customer" | "Catering Manager";
  readonly profile: ProfileDto;
  readonly save: (body: Record<string, string>) => Promise<ApiResult<ProfileDto>>;
  readonly onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState(profile.name ?? "");
  const [contactNumber, setContactNumber] = useState(profile.profile?.contactNumber ?? "");
  const [address, setAddress] = useState(profile.profile?.address ?? "");
  const [imageUrl, setImageUrl] = useState(profile.profile?.imageUrl ?? "");
  const [businessName, setBusinessName] = useState(profile.businessProfile?.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(profile.businessProfile?.description ?? "");
  const [businessContactNumber, setBusinessContactNumber] = useState(profile.businessProfile?.contactNumber ?? "");
  const [businessAddress, setBusinessAddress] = useState(profile.businessProfile?.address ?? "");
  const [businessImageUrl, setBusinessImageUrl] = useState(profile.businessProfile?.imageUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body: Record<string, string> = {};
    if (name.trim()) body.name = name.trim();
    if (contactNumber.trim()) body.contactNumber = contactNumber.trim();
    else if (profile.profile?.contactNumber) body.contactNumber = "";
    if (address.trim()) body.address = address.trim();
    else if (profile.profile?.address) body.address = "";
    if (imageUrl.trim()) body.imageUrl = imageUrl.trim();
    else if (profile.profile?.imageUrl) body.imageUrl = "";
    if (role === "Catering Manager") {
      if (businessName.trim()) body.businessName = businessName.trim();
      else if (profile.businessProfile?.businessName) body.businessName = "";
      if (businessDescription.trim()) body.businessDescription = businessDescription.trim();
      else if (profile.businessProfile?.description) body.businessDescription = "";
      if (businessContactNumber.trim()) body.businessContactNumber = businessContactNumber.trim();
      else if (profile.businessProfile?.contactNumber) body.businessContactNumber = "";
      if (businessAddress.trim()) body.businessAddress = businessAddress.trim();
      else if (profile.businessProfile?.address) body.businessAddress = "";
      if (businessImageUrl.trim()) body.businessImageUrl = businessImageUrl.trim();
      else if (profile.businessProfile?.imageUrl) body.businessImageUrl = "";
    }
    if (Object.keys(body).length === 0) {
      setFormError("Enter at least one field before saving.");
      return;
    }

    setSaving(true);
    setFormError(null);
    const result = await save(body);
    setSaving(false);
    if (!result.ok) {
      showToast({ tone: "error", title: "Profile update failed", description: describeApiError(result) });
      setFormError(describeApiError(result));
      return;
    }
    showToast({ tone: "success", title: "Profile saved" });
    onSaved();
  }

  return (
    <form className="surface-card p-6 sm:p-8" noValidate onSubmit={handleSubmit}>
      <h2 className="font-serif text-2xl text-ink">
        {role === "Customer" ? "Personal details" : "Personal and business details"}
      </h2>
      <p className="mt-2 text-sm text-ink-muted">
        Email address {profile.email ?? ""} is managed by Better Auth. Role, password, pricing,
        and payment fields are never editable here.
      </p>

      <div className="mt-6 space-y-5">
        <FormField id="profile-name" label="Full name">
          <input
            id="profile-name"
            className="field-input"
            value={name}
            disabled={saving}
            onChange={(e) => setName(e.target.value)}
          />
        </FormField>
        <FormField id="profile-contact" label="Contact number">
          <input
            id="profile-contact"
            className="field-input"
            value={contactNumber}
            disabled={saving}
            onChange={(e) => setContactNumber(e.target.value)}
          />
        </FormField>
        <FormField id="profile-address" label="Address">
          <input
            id="profile-address"
            className="field-input"
            value={address}
            disabled={saving}
            onChange={(e) => setAddress(e.target.value)}
          />
        </FormField>
        <FormField id="profile-image" label="Profile image URL" hint="External URL; uploads are not part of the MVP contract.">
          <input
            id="profile-image"
            type="url"
            className="field-input"
            value={imageUrl}
            disabled={saving}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </FormField>

        {role === "Catering Manager" && (
          <div className="space-y-5 border-t border-line pt-6">
            <h3 className="font-serif text-xl text-ink">Business profile</h3>
            <FormField id="profile-business-name" label="Business name">
              <input
                id="profile-business-name"
                className="field-input"
                value={businessName}
                disabled={saving}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </FormField>
            <FormField id="profile-business-description" label="Business description">
              <textarea
                id="profile-business-description"
                rows={3}
                className="field-input"
                value={businessDescription}
                disabled={saving}
                onChange={(e) => setBusinessDescription(e.target.value)}
              />
            </FormField>
            <FormField id="profile-business-contact" label="Business contact number">
              <input
                id="profile-business-contact"
                className="field-input"
                value={businessContactNumber}
                disabled={saving}
                onChange={(e) => setBusinessContactNumber(e.target.value)}
              />
            </FormField>
            <FormField id="profile-business-address" label="Business address">
              <input
                id="profile-business-address"
                className="field-input"
                value={businessAddress}
                disabled={saving}
                onChange={(e) => setBusinessAddress(e.target.value)}
              />
            </FormField>
            <FormField id="profile-business-image" label="Business image URL">
              <input
                id="profile-business-image"
                type="url"
                className="field-input"
                value={businessImageUrl}
                disabled={saving}
                onChange={(e) => setBusinessImageUrl(e.target.value)}
              />
            </FormField>
          </div>
        )}

        <button type="submit" className="btn-primary w-fit" disabled={saving}>
          {saving && <SpinnerIcon className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : "Save profile changes"}
        </button>

        {formError && (
          <div className="status-note flex gap-3" role="alert">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#DE6F6F]" />
            <p>{formError}</p>
          </div>
        )}
      </div>
    </form>
  );
}
