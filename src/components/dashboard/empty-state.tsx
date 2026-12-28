import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
};

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="surface-card border-dashed p-8 text-center sm:p-10">
      <span
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#DBD4C2] bg-[#F2EADA] text-[#442E13]"
        aria-hidden="true"
      >
        {icon ?? <span className="h-2 w-2 rotate-45 bg-[#F3AE58]" />}
      </span>
      <h3 className="mt-4 font-serif text-xl font-normal uppercase tracking-[0.02em] text-[#442E13]">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[#675A4A]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
