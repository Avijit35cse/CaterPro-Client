import type { ReactNode } from "react";

type DashboardPageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: DashboardPageHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-[1.15rem] border border-[#DBD4C2] bg-white px-6 py-6 shadow-[0_16px_40px_rgba(68,46,19,0.07)] sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#F3AE58]/14 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-8 top-8 hidden h-28 w-28 rounded-full border border-[#DBD4C2]/70 md:block" aria-hidden="true" />
      <div className="pointer-events-none absolute right-14 top-14 hidden h-16 w-16 rounded-full border border-[#F3AE58]/40 md:block" aria-hidden="true" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          {eyebrow && (
            <p className="flex items-center gap-2.5 text-[0.64rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F3AE58]" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="dashboard-page-title mt-3 text-[clamp(1.9rem,3.7vw,2.85rem)] leading-[1.08] tracking-[0.01em] text-[#442E13]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#675A4A]">{description}</p>
        </div>
        {actions && (
          <div className="dashboard-page-header-actions relative flex shrink-0 flex-wrap gap-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
