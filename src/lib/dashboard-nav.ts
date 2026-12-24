export type DashboardRole = "customer" | "manager" | "admin";

export type DashboardNavItem = {
  label: string;
  href: string;
};

export type DashboardNavConfig = {
  role: DashboardRole;
  roleLabel: string;
  homeHref: string;
  homeLabel: string;
  sectionLabel: string;
  items: DashboardNavItem[];
};

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavConfig> = {
  customer: {
    role: "customer",
    roleLabel: "Customer",
    homeHref: "/dashboard/customer/dashboard",
    homeLabel: "Customer dashboard",
    sectionLabel: "Customer workspace",
    items: [
      { label: "Overview", href: "/dashboard/customer/dashboard" },
      { label: "My bookings", href: "/dashboard/customer/bookings" },
      { label: "My reviews", href: "/dashboard/customer/reviews" },
      { label: "Notifications", href: "/dashboard/customer/notifications" },
      { label: "My profile", href: "/dashboard/customer/profile" },
    ],
  },
  manager: {
    role: "manager",
    roleLabel: "Catering Manager",
    homeHref: "/dashboard/manager/dashboard",
    homeLabel: "Manager dashboard",
    sectionLabel: "Catering manager workspace",
    items: [
      { label: "Overview", href: "/dashboard/manager/dashboard" },
      { label: "My packages", href: "/dashboard/manager/packages" },
      { label: "Bookings", href: "/dashboard/manager/bookings" },
      { label: "Notifications", href: "/dashboard/manager/notifications" },
      { label: "Business profile", href: "/dashboard/manager/profile" },
    ],
  },
  admin: {
    role: "admin",
    roleLabel: "Admin",
    homeHref: "/dashboard/admin/dashboard",
    homeLabel: "Admin dashboard",
    sectionLabel: "Platform administration",
    items: [
      { label: "Overview", href: "/dashboard/admin/dashboard" },
      { label: "Users", href: "/dashboard/admin/users" },
      { label: "Manager requests", href: "/dashboard/admin/manager-requests" },
      { label: "Categories", href: "/dashboard/admin/categories" },
      { label: "Packages", href: "/dashboard/admin/packages" },
      { label: "Bookings", href: "/dashboard/admin/bookings" },
    ],
  },
};

export function getDashboardBreadcrumbs(
  config: DashboardNavConfig,
  pathname: string,
): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [
    { label: "Home", href: "/" },
    { label: config.homeLabel, href: config.homeHref },
  ];

  const matched = [...config.items]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  if (matched && matched.href !== config.homeHref) {
    crumbs.push({ label: matched.label, href: matched.href });
  }

  if (matched && pathname !== matched.href) {
    const suffix = pathname.slice(matched.href.length).replace(/^\//, "");
    if (suffix) {
      const isEdit = suffix.endsWith("/edit");
      const isNew = suffix === "new";
      crumbs.push({
        label: isEdit ? "Edit package" : isNew ? "New package" : "Details",
      });
    }
  }

  return crumbs;
}
