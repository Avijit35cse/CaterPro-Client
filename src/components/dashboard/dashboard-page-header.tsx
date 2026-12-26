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
    <div className="flex flex-col gap-5 border-b border-[#E2E6DF] pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <p className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#173D32]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9B979]" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h1 className="dashboard-page-title mt-3 text-[clamp(1.9rem,3.7vw,2.75rem)] leading-[1.1] tracking-[-0.025em] text-[#252923]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#66716A]">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
