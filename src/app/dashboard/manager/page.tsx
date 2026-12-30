import { redirect } from "next/navigation";
import { DASHBOARD_OVERVIEW_PATHS } from "@/lib/dashboard-routes";

export const dynamic = "force-dynamic";

export default function ManagerDashboardBasePage() {
  redirect(DASHBOARD_OVERVIEW_PATHS.manager);
}
