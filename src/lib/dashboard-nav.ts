export type DashboardRole = "customer" | "manager" | "admin";

export type DashboardNavItem = {
  label: string;
  href: string;
  group?: string;
};

export type DashboardNavGroup = {
  label: string;
  items: DashboardNavItem[];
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
      { label: "Overview", href: "/dashboard/customer/dashboard", group: "Workspace" },
      { label: "Explore packages", href: "/dashboard/customer/packages", group: "Workspace" },
      { label: "My bookings", href: "/dashboard/customer/bookings", group: "Workspace" },
      { label: "My wishlist", href: "/dashboard/customer/wishlist", group: "Workspace" },
      { label: "Payment history", href: "/dashboard/customer/payments", group: "Workspace" },
      { label: "My reviews", href: "/dashboard/customer/reviews", group: "Account" },
      { label: "Notifications", href: "/dashboard/customer/notifications", group: "Account" },
      { label: "My profile", href: "/dashboard/customer/profile", group: "Account" },
    ],
  },
  manager: {
    role: "manager",
    roleLabel: "Catering Manager",
    homeHref: "/dashboard/manager/dashboard",
    homeLabel: "Manager dashboard",
    sectionLabel: "Catering manager workspace",
    items: [
      { label: "Overview", href: "/dashboard/manager/dashboard", group: "Operations" },
      { label: "My packages", href: "/dashboard/manager/packages", group: "Operations" },
      { label: "Bookings", href: "/dashboard/manager/bookings", group: "Operations" },
      { label: "Events", href: "/dashboard/manager/events", group: "Operations" },
      { label: "Payments", href: "/dashboard/manager/payments", group: "Operations" },
      { label: "Notifications", href: "/dashboard/manager/notifications", group: "Account" },
      { label: "Business profile", href: "/dashboard/manager/profile", group: "Account" },
    ],
  },
  admin: {
    role: "admin",
    roleLabel: "Admin",
    homeHref: "/dashboard/admin/dashboard",
    homeLabel: "Admin dashboard",
    sectionLabel: "Platform administration",
    items: [
      { label: "Overview", href: "/dashboard/admin/dashboard", group: "Overview" },
      { label: "Customers", href: "/dashboard/admin/customers", group: "People" },
      { label: "Managers", href: "/dashboard/admin/managers", group: "People" },
      { label: "Users", href: "/dashboard/admin/users", group: "People" },
      { label: "Manager requests", href: "/dashboard/admin/manager-requests", group: "People" },
      { label: "Categories", href: "/dashboard/admin/categories", group: "Catalog" },
      { label: "Packages", href: "/dashboard/admin/packages", group: "Catalog" },
      { label: "Bookings", href: "/dashboard/admin/bookings", group: "Operations" },
      { label: "Testimonials", href: "/dashboard/admin/testimonials", group: "Operations" },
      { label: "Transactions", href: "/dashboard/admin/transactions", group: "Operations" },
    ],
  },
};

export function groupDashboardNavItems(
  items: readonly DashboardNavItem[],
): DashboardNavGroup[] {
  const groups: DashboardNavGroup[] = [];

  for (const item of items) {
    const label = item.group ?? "Workspace";
    const existing = groups.find((group) => group.label === label);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.push({ label, items: [item] });
    }
  }

  return groups;
}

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
