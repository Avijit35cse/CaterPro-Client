
import type { Metadata } from "next";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { ManagerBookingsTable } from "./manager-bookings-table";

export const metadata: Metadata = {
  title: "Manager Bookings",
  description: "Catering manager booking management preview.",
};

export default function ManagerBookingsPage() {
  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />

      <DashboardPageHeader
        eyebrow="Booking management"
        title="Booking requests for your packages."
        description="Ownership-filtered view with read-only immutable snapshot totals. Accept/reject is limited to Pending requests and progress updates follow the normal confirmed sequence only."
      />

      <ManagerBookingsTable />
    </div>
  );
}
