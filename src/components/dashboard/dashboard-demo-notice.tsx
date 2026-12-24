import { DemoNotice } from "@/components/ui/demo-notice";
import type { DashboardRole } from "@/lib/dashboard-nav";

const ROLE_NOTES: Record<DashboardRole, string> = {
  customer:
    "This Customer workspace uses temporary demo data. Authentication, session, and role protection are connected, but domain backend APIs are not yet available. No bookings, payments, reviews, profile changes, or notifications are real.",
  manager:
    "This Catering Manager workspace uses temporary demo data. Authentication, session, and role protection are connected, but domain backend APIs are not yet available. No packages, booking decisions, progress updates, or profile changes are real.",
  admin:
    "This Admin workspace uses temporary demo data. Authentication, session, and role protection are connected, but domain backend APIs are not yet available. No approvals, role changes, category/package edits, or booking actions are real.",
};

type DashboardDemoNoticeProps = {
  role: DashboardRole;
  extra?: string;
};

export function DashboardDemoNotice({ role, extra }: DashboardDemoNoticeProps) {
  return (
    <DemoNotice title="Demo dashboard preview — UI only">
      {ROLE_NOTES[role]}
      {extra ? ` ${extra}` : ""}
    </DemoNotice>
  );
}
