"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/layout/brand-mark";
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
    <aside className="hidden w-[17rem] shrink-0 border-r border-[#DBD4C2]/15 bg-[linear-gradient(180deg,#442E13_0%,#38250f_58%,#2d1d0b_100%)] text-[#F2EADA] lg:flex lg:flex-col">
      <div className="sticky top-[4.5rem] flex h-[calc(100dvh-4.5rem)] flex-col">
        <div className="flex items-center gap-3 border-b border-[#DBD4C2]/15 px-5 py-5">
          <BrandLogo inverse className="brand-logo-prominent h-12 w-12" />
          <div className="min-w-0">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#F3AE58]">
              CaterPro workspace
            </p>
            <p className="mt-2 truncate font-serif text-lg font-normal tracking-[0.01em] text-[#F2EADA]">
              {config.roleLabel}
            </p>
          </div>
        </div>

        <nav
          aria-label={config.sectionLabel}
          className="dashboard-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-5"
        >
          <div className="space-y-6">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#F2EADA]/42">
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
                              ? "bg-[#F3AE58] text-[#442E13] shadow-[0_8px_20px_rgba(0,0,0,0.16)]"
                              : "text-[#F2EADA]/72 hover:bg-white/[0.08] hover:text-[#F2EADA]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              active ? "bg-[#442E13]" : "bg-[#DBD4C2]/35"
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

        <div className="border-t border-[#DBD4C2]/15 p-4">
          <Link
            href="/"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#F2EADA]/10 px-3 py-2.5 text-sm font-medium text-[#F2EADA]/75 transition-colors hover:border-[#F3AE58]/40 hover:bg-[#F3AE58]/10 hover:text-[#F3AE58]"
          >
            Back to public site
            <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <p className="mt-3 px-3 text-[0.64rem] leading-5 text-[#F2EADA]/40">
            Role-based workspace
          </p>
        </div>
      </div>
    </aside>
  );
}
