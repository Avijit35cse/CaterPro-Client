"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { AdminRoleControl, type AssignableUserRole } from "@/components/dashboard/admin-role-control";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ArrowRightIcon, SearchIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import { getAdminManagers, setManagerActive, setUserRole } from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { UserSummaryDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 10;
type ActivationFilter = "" | "active" | "inactive";

function userDisplayName(user: UserSummaryDto): string {
  return user.name ?? user.email ?? user.id;
}

function activationLabel(manager: UserSummaryDto): string {
  if (manager.managerActive === true) return "Active";
  if (manager.managerActive === false) return "Inactive";
  return "Not recorded";
}

export default function AdminManagersClientPage() {
  const { role, profile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [activationFilter, setActivationFilter] = useState<ActivationFilter>("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const managers = useApiResource<UserSummaryDto[]>(
    () =>
      getAdminManagers({
        ...(appliedSearch ? { search: appliedSearch } : {}),
        ...(activationFilter
          ? { managerActive: activationFilter === "active" }
          : {}),
        page,
        limit: PAGE_SIZE,
      }),
    [appliedSearch, activationFilter, page],
    isAdmin,
  );

  if (!isAdmin) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const selfUserId = profile?.id;
  const pagination = managers.meta?.pagination;
  const total = pagination?.total ?? managers.data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Boolean(appliedSearch || activationFilter);

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setSearchInput("");
    setAppliedSearch("");
    setActivationFilter("");
    setPage(1);
  }

  async function toggleManagerActive(manager: UserSummaryDto) {
    setBusyId(manager.id);
    try {
      const nextState = manager.managerActive === false;
      const result = await setManagerActive(manager.id, nextState);
      if (!result.ok) {
        showToast({
          tone: "error",
          title: "Account update failed",
          description: describeApiError(result),
        });
        return;
      }

      showToast({
        tone: "success",
        title: nextState ? "Manager activated" : "Manager deactivated",
      });
      await managers.reload();
    } catch {
      showToast({
        tone: "error",
        title: "Account update failed",
        description: "Unable to update manager activation. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function changeUserRole(
    manager: UserSummaryDto,
    nextRole: AssignableUserRole,
  ) {
    if (!selfUserId || selfUserId === manager.id) return;

    setBusyId(manager.id);
    try {
      const result = await setUserRole(manager.id, nextRole);
      if (!result.ok) {
        showToast({
          tone: "error",
          title: "Role update failed",
          description: describeApiError(result),
        });
        return;
      }

      showToast({
        tone: "success",
        title: "Role updated",
        description: `${userDisplayName(manager)} is now ${result.data.role}.`,
      });
      await managers.reload();
    } catch {
      showToast({
        tone: "error",
        title: "Role update failed",
        description: "Unable to update the account role. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function renderRoleControl(manager: UserSummaryDto) {
    const isSelf = Boolean(selfUserId) && selfUserId === manager.id;

    return (
      <div className="space-y-2">
        <StatusBadge label="Catering Manager" />
        <AdminRoleControl
          key={`${manager.id}-Catering Manager`}
          userName={userDisplayName(manager)}
          currentRole="Catering Manager"
          disabled={!selfUserId || isSelf}
          disabledLabel={isSelf ? "Current account" : "Role change unavailable"}
          busy={busyId === manager.id}
          onChange={(nextRole) => changeUserRole(manager, nextRole)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Catering managers"
        title="Manager accounts and businesses."
        description="Review available manager and business information, manage account activation, and change roles through confirmed Admin actions."
        actions={
          <Link href="/dashboard/admin/manager-requests" className="btn-secondary w-fit">
            Review access requests
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-managers-filter-title">
        <h2 id="admin-managers-filter-title" className="text-base font-bold text-ink">
          Search managers
        </h2>
        <form onSubmit={applySearch} className="mt-4 grid gap-4 sm:grid-cols-[1fr_14rem_auto]">
          <div>
            <label htmlFor="admin-managers-search" className="field-label">
              Name or email
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="admin-managers-search"
                type="search"
                className="field-input pl-10"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search managers"
              />
            </div>
          </div>
          <div>
            <label htmlFor="admin-managers-activation" className="field-label">
              Activation status
            </label>
            <select
              id="admin-managers-activation"
              className="field-input"
              value={activationFilter}
              onChange={(event) => {
                setActivationFilter(event.target.value as ActivationFilter);
                setPage(1);
              }}
            >
              <option value="">All activation statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <button type="submit" className="btn-primary w-fit">Apply</button>
            {hasFilters && (
              <button type="button" className="btn-secondary w-fit" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
        </form>
      </section>

      <section aria-labelledby="admin-managers-title" className="space-y-4">
        <h2 id="admin-managers-title" className="font-serif text-2xl text-ink">
          Catering managers{!managers.loading && managers.data ? ` (${total})` : ""}
        </h2>

        {managers.loading ? (
          <DashboardLoading label="Loading catering managers..." />
        ) : managers.error ? (
          <DashboardError message={managers.error} onRetry={() => void managers.reload()} />
        ) : (
          <>
            <DataTable
              caption="Live Catering Manager accounts from the Admin manager API"
              getRowKey={(manager) => manager.id}
              rows={managers.data ?? []}
              empty="No catering managers match the current filters."
              columns={[
                {
                  key: "manager",
                  header: "Manager",
                  render: (manager) => (
                    <div>
                      <p className="font-semibold">{userDisplayName(manager)}</p>
                      <p className="text-xs text-ink-muted">
                        {manager.email ?? "Email not available"}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "business",
                  header: "Business",
                  render: (manager) => (
                    <div>
                      <p className="font-semibold">
                        {manager.businessProfile?.businessName ?? "Not provided"}
                      </p>
                      {manager.businessProfile?.contactNumber && (
                        <p className="text-xs text-ink-muted">
                          {manager.businessProfile.contactNumber}
                        </p>
                      )}
                      {manager.businessProfile?.address && (
                        <p className="mt-1 text-xs leading-5 text-ink-muted">
                          {manager.businessProfile.address}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: "activation",
                  header: "Activation",
                  render: (manager) => (
                    <div className="space-y-2">
                      <StatusBadge label={activationLabel(manager)} />
                      <div>
                        <button
                          type="button"
                          className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                          disabled={busyId === manager.id}
                          onClick={() => void toggleManagerActive(manager)}
                        >
                          {manager.managerActive === false ? "Activate" : "Deactivate"}
                        </button>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "role",
                  header: "Role and access",
                  render: renderRoleControl,
                },
                {
                  key: "id",
                  header: "User ID",
                  render: (manager) => (
                    <span className="font-mono text-xs">{manager.id}</span>
                  ),
                },
                {
                  key: "details",
                  header: "Details",
                  render: (manager) => (
                    <Link
                      href={`/dashboard/admin/managers/${encodeURIComponent(manager.id)}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      aria-label={`View details for ${userDisplayName(manager)}`}
                    >
                      View details
                      <ArrowRightIcon className="h-4 w-4 shrink-0" />
                    </Link>
                  ),
                },
              ]}
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-muted">
                {total === 0
                  ? "No catering managers to display."
                  : `Showing ${rangeStart}-${rangeEnd} of ${total} catering managers.`}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-ink-muted">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <p className="field-hint">
          &ldquo;Not recorded&rdquo; means the API did not return an activation value for the
          account. Activating or deactivating updates that recorded value.
        </p>
      </section>
    </div>
  );
}
