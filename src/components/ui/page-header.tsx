import type { ReactNode } from "react";

type PageHeaderProps = {
  kicker: string;
  title: string;
  lead: string;
  badge?: ReactNode;
};

export function PageHeader({ kicker, title, lead, badge }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-[#442E13] text-[#F2EADA]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(243,174,88,0.22),transparent_24rem),radial-gradient(circle_at_5%_95%,rgba(222,111,111,0.14),transparent_22rem)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-0 hidden h-96 w-96 rounded-full border border-[#F3AE58]/20 lg:block" aria-hidden="true" />
      <div className="anika-decor-float anika-float-slow pointer-events-none absolute right-[8%] top-14 hidden h-44 w-44 rounded-full border border-[#DBD4C2]/20 lg:block" aria-hidden="true" />
      <div className="anika-decor-float anika-float-delayed pointer-events-none absolute left-[7%] top-10 hidden h-3 w-3 rounded-full bg-[#F3AE58] lg:block" aria-hidden="true" />
      <div className="container-shell relative py-16 sm:py-20 lg:py-24">
        <div className="flex min-w-0 flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-4xl">
            <p className="section-kicker public-eyebrow-light">{kicker}</p>
            <h1 className="mt-5 font-serif text-[clamp(2.6rem,5.7vw,5rem)] font-normal uppercase leading-[1.02] tracking-[0.015em] text-[#F2EADA] text-balance">
              {title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#F2EADA]/72">{lead}</p>
          </div>
          {badge ? <div className="shrink-0">{badge}</div> : null}
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent" aria-hidden="true" />
    </section>
  );
}
