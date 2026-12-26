"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  groupDashboardNavItems,
  type DashboardNavConfig,
} from "@/lib/dashboard-nav";

type DashboardSidebarProps = {
  config: DashboardNavConfig;
};

export function DashboardSidebar({ config }: DashboardSidebarProps) {
  const pathname = usePathname();
  const groups = groupDashboardNavItems(config.items);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-[17rem] shrink-0 border-r border-white/10 bg-[#173D32] text-[#F7F4EC] lg:flex lg:flex-col">
      <div className="sticky top-[4.5rem] flex h-[calc(100dvh-4.5rem)] flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#D9B979]">
            CaterPro workspace
          </p>
          <p className="mt-2 text-base font-semibold text-white">
            {config.roleLabel}
          </p>
        </div>

        <nav
          aria-label={config.sectionLabel}
          className="dashboard-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-5"
        >
          <div className="space-y-6">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/40">
                  {group.label}
                </p>
                <ul className="mt-2 space-y-1">
                  {group.items.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`dashboard-sidebar-link relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                            active
                              ? "bg-[#F7F4EC] text-[#173D32] shadow-[0_8px_20px_rgba(0,0,0,0.12)]"
                              : "text-white/70 hover:bg-white/[0.08] hover:text-white"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? "bg-[#C87553]" : "bg-white/25"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            Back to public site
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <p className="mt-3 px-3 text-[0.68rem] leading-5 text-white/40">
            Role-based workspace
          </p>
        </div>
      </div>
    </aside>
  );
}
