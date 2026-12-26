import type { ReactNode } from "react";

type PageHeaderProps = {
  kicker: string;
  title: string;
  lead: string;
  badge?: ReactNode;
};

export function PageHeader({ kicker, title, lead, badge }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-forest/10 bg-ivory">
      <div className="pointer-events-none absolute bottom-0 right-[8%] hidden h-24 w-24 border-b border-r border-gold/60 lg:block" aria-hidden="true" />
      <div className="container-shell py-14 sm:py-18 lg:py-20">
        <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-4xl">
            <p className="section-kicker">{kicker}</p>
            <h1 className="mt-5 font-serif text-[clamp(2.5rem,5.5vw,4.75rem)] font-medium leading-[1.03] tracking-[-0.04em] text-forest text-balance">
              {title}
            </h1>
            <p className="section-lead mt-5">{lead}</p>
          </div>
          {badge ? <div className="shrink-0">{badge}</div> : null}
        </div>
      </div>
    </section>
  );
}
