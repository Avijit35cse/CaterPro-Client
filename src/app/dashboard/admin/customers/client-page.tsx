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
import { getAdminCustomers, setUserRole } from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { UserSummaryDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

const PAGE_SIZE = 10;

function userDisplayName(user: UserSummaryDto): string {
  return user.name ?? user.email ?? user.id;
}

export default function AdminCustomersClientPage() {
  const { role, profile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const customers = useApiResource<UserSummaryDto[]>(
    () =>
      getAdminCustomers({
        ...(appliedSearch ? { search: appliedSearch } : {}),
        page,
        limit: PAGE_SIZE,
      }),
    [appliedSearch, page],
    isAdmin,
  );

  if (!isAdmin) {
    return <DashboardLoading label="Confirming your role..." />;
  }

  const selfUserId = profile?.id;
  const pagination = customers.meta?.pagination;
  const total = pagination?.total ?? customers.data?.length ?? 0;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  }

  function clearSearch() {
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
  }

  async function changeUserRole(
    user: UserSummaryDto,
    nextRole: AssignableUserRole,
  ) {
    if (!selfUserId || selfUserId === user.id) return;

    setBusyId(user.id);
    try {
      const result = await setUserRole(user.id, nextRole);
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
        description: `${userDisplayName(user)} is now ${result.data.role}.`,
      });
      await customers.reload();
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

  function renderRoleControl(user: UserSummaryDto) {
    const isSelf = Boolean(selfUserId) && selfUserId === user.id;

    return (
      <div className="space-y-2">
        <StatusBadge label="Customer" />
        <AdminRoleControl
          key={`${user.id}-Customer`}
          userName={userDisplayName(user)}
          currentRole="Customer"
          disabled={!selfUserId || isSelf}
          disabledLabel={isSelf ? "Current account" : "Role change unavailable"}
          busy={busyId === user.id}
          onChange={(nextRole) => changeUserRole(user, nextRole)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Customer accounts"
        title="Customers."
        description="Search customer accounts and review the profile information available from the live Admin API. Role changes require confirmation and cannot be applied to your own account."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="admin-customers-search-title">
        <h2 id="admin-customers-search-title" className="text-base font-bold text-ink">
          Search customers
        </h2>
        <form onSubmit={applySearch} className="mt-4 flex max-w-xl flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="admin-customers-search"
              type="search"
              className="field-input pl-10"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name or email"
            />
          </div>
          <button type="submit" className="btn-primary w-fit">Search</button>
          {appliedSearch && (
            <button type="button" className="btn-secondary w-fit" onClick={clearSearch}>
              Clear
            </button>
          )}
        </form>
      </section>

      <section aria-labelledby="admin-customers-title" className="space-y-4">
        <h2 id="admin-customers-title" className="font-serif text-2xl text-ink">
          Customer accounts{!customers.loading && customers.data ? ` (${total})` : ""}
        </h2>

        {customers.loading ? (
          <DashboardLoading label="Loading customers..." />
        ) : customers.error ? (
          <DashboardError message={customers.error} onRetry={() => void customers.reload()} />
        ) : (
          <>
            <DataTable
              caption="Live customer accounts from the Admin customer API"
              getRowKey={(user) => user.id}
              rows={customers.data ?? []}
              empty={
                appliedSearch
                  ? "No customers match this search."
                  : "No customer accounts are available."
              }
              columns={[
                {
                  key: "customer",
                  header: "Customer",
                  render: (user) => (
                    <div>
                      <p className="font-semibold">{userDisplayName(user)}</p>
                      <p className="text-xs text-ink-muted">{user.email ?? "Email not available"}</p>
                    </div>
                  ),
                },
                {
                  key: "contact",
                  header: "Contact",
                  render: (user) => user.profile?.contactNumber ?? "Not provided",
                },
                {
                  key: "location",
                  header: "Address",
                  render: (user) => user.profile?.address ?? "Not provided",
                },
                {
                  key: "role",
                  header: "Role and access",
                  render: renderRoleControl,
                },
                {
                  key: "id",
                  header: "User ID",
                  render: (user) => <span className="font-mono text-xs">{user.id}</span>,
                },
                {
                  key: "details",
                  header: "Details",
                  render: (user) => (
                    <Link
                      href={`/dashboard/admin/customers/${encodeURIComponent(user.id)}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                      aria-label={`View details for ${userDisplayName(user)}`}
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
                  ? "No customers to display."
                  : `Showing ${rangeStart}-${rangeEnd} of ${total} customers.`}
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
      </section>
    </div>
  );
}
