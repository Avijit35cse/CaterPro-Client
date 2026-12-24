"use client";

import type { Metadata } from "next";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { DashboardError, DashboardLoading } from "@/components/dashboard/dashboard-states";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useToast } from "@/components/ui/toast-provider";
import { describeApiError } from "@/lib/api-client";
import { getNotifications, markNotificationRead } from "@/lib/customer-client";
import type { NotificationDto } from "@/lib/domain-types";
import { useApiResource } from "@/lib/use-api-resource";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Customer in-app notification history.",
};

export default function CustomerNotificationsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();
  const isCustomer = role === "Customer";
  const [readState, setReadState] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const resource = useApiResource<NotificationDto[]>(
    () => getNotifications({ ...(readState ? { readState } : {}), limit: 100 }),
    [readState],
    isCustomer,
  );

  if (!isCustomer) return <DashboardLoading label="Confirming your role..." />;

  async function handleMarkRead(notificationId: string) {
    setPendingId(notificationId);
    const result = await markNotificationRead(notificationId);
    setPendingId(null);
    if (!result.ok) {
      showToast({ tone: "error", title: "Could not mark as read", description: describeApiError(result) });
      return;
    }
    showToast({ tone: "success", title: "Notification marked as read" });
    await resource.reload();
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Notifications"
        title="Your in-app notification history."
        description="Only your own notifications are shown. Read and Unread records are viewable, and only you can mark your notifications as Read."
      />

      <section aria-labelledby="notifications-title" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="notifications-title" className="font-serif text-2xl text-ink">
            Notifications{resource.data ? ` (${resource.data.length})` : ""}
          </h2>
          <div>
            <label htmlFor="notification-filter" className="field-label">
              Read state
            </label>
            <select
              id="notification-filter"
              className="field-input min-w-[10rem]"
              value={readState}
              onChange={(e) => setReadState(e.target.value)}
            >
              <option value="">All notifications</option>
              <option value="Unread">Unread</option>
              <option value="Read">Read</option>
            </select>
          </div>
        </div>

        {resource.loading ? (
          <DashboardLoading label="Loading notifications..." />
        ) : resource.error ? (
          <DashboardError message={resource.error} onRetry={() => void resource.reload()} />
        ) : (
          <DataTable
            caption="Customer notifications"
            getRowKey={(notification) => notification.id}
            rows={resource.data ?? []}
            empty="No notifications match this filter."
            columns={[
              {
                key: "event",
                header: "Event type",
                render: (n) => <span className="font-semibold">{n.eventType}</span>,
              },
              { key: "message", header: "Message", render: (n) => n.message },
              {
                key: "booking",
                header: "Booking",
                render: (n) =>
                  n.context?.bookingId ? (
                    <Link
                      href={`/dashboard/customer/bookings/${n.context.bookingId}`}
                      className="font-semibold text-brand hover:underline"
                    >
                      View booking
                    </Link>
                  ) : (
                    <span className="text-xs text-ink-muted">N/A</span>
                  ),
              },
              { key: "date", header: "Created", render: (n) => n.createdAt.slice(0, 16).replace("T", " ") },
              {
                key: "state",
                header: "Read state",
                render: (n) => <StatusBadge label={n.readState} />,
              },
              {
                key: "action",
                header: "Action",
                render: (n) =>
                  n.readState === "Unread" ? (
                    <button
                      type="button"
                      className="btn-secondary min-h-[2.25rem] px-3 py-1 text-xs"
                      disabled={pendingId === n.id}
                      onClick={() => void handleMarkRead(n.id)}
                    >
                      {pendingId === n.id ? "Saving..." : "Mark as read"}
                    </button>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      Read {n.readAt ? n.readAt.slice(0, 10) : ""}
                    </span>
                  ),
              },
            ]}
          />
        )}
        <p className="field-hint">
          Notification creation is system-only for confirmed lifecycle events; no email or SMS
          channel is in MVP. No custom status, delete, or bulk-update control is shown.
        </p>
      </section>
    </div>
  );
}
