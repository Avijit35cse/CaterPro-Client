"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useToast } from "@/components/ui/toast-provider";
import { decideManagerAccessRequest, getAdminManagerAccessRequests } from "@/lib/admin-client";
import { describeApiError } from "@/lib/api-client";
import type { ManagerAccessRequestDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

export default function AdminManagerRequestsClientPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isAdmin = role === "Admin";
  const [busyId, setBusyId] = useState<string | null>(null);

  const requests = useApiResource<ManagerAccessRequestDto[]>(
    () => getAdminManagerAccessRequests({ limit: 100 }),
    [],
    isAdmin,
  );

  if (!isAdmin) return <DashboardLoading label="Confirming your role..." />;
  if (requests.loading) return <DashboardLoading label="Loading access requests..." />;
  if (requests.error) {
    return <DashboardError message={requests.error} onRetry={() => void requests.reload()} />;
  }

  const rows = requests.data ?? [];
  const pendingCount = rows.filter((request) => request.status === "Pending").length;

  async function decide(requestId: string, decision: "Approved" | "Rejected") {
    setBusyId(requestId);
    const result = await decideManagerAccessRequest(requestId, decision);
    setBusyId(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Decision failed", description: describeApiError(result) });
      return;
    }
    showToast({
      tone: "success",
      title: decision === "Approved" ? "Manager access approved" : "Manager access rejected",
    });
    await requests.reload();
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Manager access governance"
        title="Manager access requests."
        description="Only an authorized Admin may review and decide a Customer's Manager-access request. Approval changes the user role from Customer to Catering Manager; rejection leaves the user as Customer."
      />

      <section aria-labelledby="requests-title" className="space-y-4">
        <h2 id="requests-title" className="font-serif text-2xl text-ink">
          Access requests ({rows.length} · {pendingCount} pending)
        </h2>
        <DataTable
          caption="Customer manager-access requests"
          getRowKey={(request) => request.id}
          rows={rows}
          empty="No manager-access requests have been submitted."
          columns={[
            {
              key: "requester",
              header: "Requester",
              render: (r) => (
                <div>
                  <p className="font-semibold">{r.user?.name ?? r.userId}</p>
                  <p className="text-xs text-ink-muted">{r.requestedRole} · {r.userId}</p>
                </div>
              ),
            },
            { key: "submitted", header: "Submitted", render: (r) => r.submittedAt.slice(0, 10) },
            {
              key: "status",
              header: "Request status",
              render: (r) => <StatusBadge label={r.status} />,
            },
            {
              key: "review",
              header: "Decision",
              render: (r) =>
                r.review
                  ? `${r.review.decidedAt.slice(0, 10)} · ${r.review.decidedBy}`
                  : "—",
            },
            {
              key: "actions",
              header: "Decision",
              render: (r) =>
                r.status === "Pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-primary min-h-[2.25rem] px-3 py-1 text-xs"
                      disabled={busyId === r.id}
                      onClick={() => void decide(r.id, "Approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                      disabled={busyId === r.id}
                      onClick={() => void decide(r.id, "Rejected")}
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-ink-muted">Decision recorded</span>
                ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="documents-title">
        <h2 id="documents-title" className="mb-4 font-serif text-2xl text-ink">
          Supporting documents
        </h2>
        <EmptyState
          title="No request documents defined in MVP"
          description="Required documents and request detail fields are pending clarification. No upload control or supporting document list is shown."
        />
      </section>
    </div>
  );
}
