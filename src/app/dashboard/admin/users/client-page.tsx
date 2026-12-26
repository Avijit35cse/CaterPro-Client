"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { AdminRoleControl, type AssignableUserRole } from "@/components/dashboard/admin-role-control";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { SearchIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast-provider";
import {
  getAdminCustomers,
  getAdminManagers,
  setManagerActive,
  setUserRole,
} from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { UserSummaryDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

function userDisplayName(user: UserSummaryDto): string {
  return user.name ?? user.email ?? user.id;
}

export default function AdminUsersClientPage() {
  const { role, profile } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const customers = useApiResource<UserSummaryDto[]>(
    () => getAdminCustomers({ search: appliedSearch || undefined, limit: 100 }),
    [appliedSearch],
    isAdmin,
  );
  const managers = useApiResource<UserSummaryDto[]>(
    () => getAdminManagers({ search: appliedSearch || undefined, limit: 100 }),
    [appliedSearch],
    isAdmin,
  );

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;

  const selfUserId = profile?.id;

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(search.trim());
  }

  async function toggleManagerActive(manager: UserSummaryDto) {
    const nextState = manager.managerActive === false;
    setBusyId(manager.id);
    const result = await setManagerActive(manager.id, nextState);
    setBusyId(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Account update failed", description: describeApiError(result) });
      return;
    }
    showToast({
      tone: "success",
      title: nextState ? "Manager activated" : "Manager deactivated",
    });
    await managers.reload();
  }

  async function changeUserRole(
    user: UserSummaryDto,
    nextRole: AssignableUserRole,
  ) {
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
      await Promise.all([customers.reload(), managers.reload()]);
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

  function renderRoleControl(
    user: UserSummaryDto,
    currentRole: AssignableUserRole,
  ) {
    const isSelf = Boolean(selfUserId) && selfUserId === user.id;

    return (
      <div className="space-y-2">
        <StatusBadge label={currentRole} />
        <AdminRoleControl
          key={`${user.id}-${currentRole}`}
          userName={userDisplayName(user)}
          currentRole={currentRole}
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
        eyebrow="User governance"
        title="Customers and catering managers."
        description="Admin-only account lists, role management, and manager activation controls. Role changes require confirmation, and an Admin cannot change their own role."
      />

      <section className="surface-card p-5 sm:p-6" aria-labelledby="user-search-title">
        <h2 id="user-search-title" className="text-base font-bold text-ink">
          Search accounts
        </h2>
        <form onSubmit={applySearch} className="mt-4 flex max-w-lg flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="admin-user-search"
              type="search"
              className="field-input pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
            />
          </div>
          <button type="submit" className="btn-primary w-fit">Search</button>
          {appliedSearch && (
            <button
              type="button"
              className="btn-secondary w-fit"
              onClick={() => { setSearch(""); setAppliedSearch(""); }}
            >
              Clear
            </button>
          )}
        </form>
      </section>

      <section aria-labelledby="customers-title" className="space-y-4">
        <h2 id="customers-title" className="font-serif text-2xl text-ink">
          Customers ({(customers.data ?? []).length})
        </h2>
        {customers.loading ? (
          <DashboardLoading label="Loading customers..." />
        ) : customers.error ? (
          <DashboardError message={customers.error} onRetry={() => void customers.reload()} />
        ) : (
          <DataTable
            caption="Customer accounts — no auth secrets shown"
            getRowKey={(user) => user.id}
            rows={customers.data ?? []}
            empty="No customers found."
            columns={[
              { key: "label", header: "Customer", render: (u) => <span className="font-semibold">{u.name ?? u.email ?? u.id}</span> },
              { key: "contact", header: "Contact", render: (u) => u.profile?.contactNumber ?? u.email ?? "—" },
              {
                key: "role",
                header: "Role and access",
                render: (u) => renderRoleControl(u, "Customer"),
              },
              { key: "id", header: "User ID", render: (u) => <span className="font-mono text-xs">{u.id}</span> },
            ]}
          />
        )}
      </section>

      <section aria-labelledby="managers-title" className="space-y-4">
        <h2 id="managers-title" className="font-serif text-2xl text-ink">
          Catering managers ({(managers.data ?? []).length})
        </h2>
        {managers.loading ? (
          <DashboardLoading label="Loading catering managers..." />
        ) : managers.error ? (
          <DashboardError message={managers.error} onRetry={() => void managers.reload()} />
        ) : (
          <DataTable
            caption="Catering manager accounts"
            getRowKey={(user) => user.id}
            rows={managers.data ?? []}
            empty="No catering managers found."
            columns={[
              { key: "label", header: "Manager", render: (u) => <span className="font-semibold">{u.name ?? u.email ?? u.id}</span> },
              { key: "contact", header: "Contact", render: (u) => u.profile?.contactNumber ?? u.email ?? "—" },
              { key: "business", header: "Business", render: (u) => u.businessProfile?.businessName ?? "—" },
              {
                key: "role",
                header: "Role and access",
                render: (u) => renderRoleControl(u, "Catering Manager"),
              },
              {
                key: "state",
                header: "Activation",
                render: (u) => <StatusBadge label={u.managerActive === false ? "Inactive" : "Active"} />,
              },
              {
                key: "activation",
                header: "Account state",
                render: (u) => (
                  <button
                    type="button"
                    className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                    disabled={busyId === u.id}
                    onClick={() => void toggleManagerActive(u)}
                  >
                    {u.managerActive === false ? "Activate" : "Deactivate"}
                  </button>
                ),
              },
            ]}
          />
        )}
        <p className="field-hint">
          Manager deactivation affects catalog/booking availability according to backend
          authorization rules. Self-role changes are forbidden; Manager grants must follow the
          Admin-controlled request/approval workflow.
        </p>
      </section>
    </div>
  );
}
