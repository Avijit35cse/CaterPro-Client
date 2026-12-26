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
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#CBD5CD] bg-[#FAFBF8] text-[#173D32]"
        aria-hidden="true"
      >
        {icon ?? <span className="h-2 w-2 rounded-full bg-[#D9B979]" />}
      </span>
      <h3 className="mt-4 text-lg font-semibold text-[#252923]">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[#66716A]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
