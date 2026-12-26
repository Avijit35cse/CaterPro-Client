import type { ReactNode } from "react";

type SummaryCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
};

export function SummaryCard({ label, value, hint, icon }: SummaryCardProps) {
  return (
    <article className="surface-card flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#66716A]">
          {label}
        </p>
        {icon && (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E6DF] bg-[#F4F5F0] text-[#173D32]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 break-words text-[1.9rem] font-semibold leading-none tracking-[-0.03em] text-[#252923] tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-3 text-xs leading-5 text-[#66716A]">{hint}</p>}
    </article>
  );
}
