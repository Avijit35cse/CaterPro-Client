export type DashboardRouteRole = "customer" | "manager" | "admin";

export const DASHBOARD_BASE_PATHS: Readonly<Record<DashboardRouteRole, string>> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

export const DASHBOARD_OVERVIEW_PATHS: Readonly<Record<DashboardRouteRole, string>> = {
  customer: "/dashboard/customer/dashboard",
  manager: "/dashboard/manager/dashboard",
  admin: "/dashboard/admin/dashboard",
};

export const UNAUTHORIZED_PATH = "/unauthorized";
