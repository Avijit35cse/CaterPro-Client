import Link from "next/link";

type CatalogMessageProps = {
  readonly title: string;
  readonly description: string;
  readonly action?: {
    readonly label: string;
    readonly href: string;
  };
};

export function CatalogMessage({ title, description, action }: CatalogMessageProps) {
  return (
    <div className="surface-card p-8 text-center" role="status">
      <h3 className="font-serif text-2xl font-normal uppercase tracking-[0.02em] text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ink-muted">{description}</p>
      {action ? (
        <div className="mt-6">
          <Link href={action.href} className="btn-secondary">
            {action.label}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export function CatalogCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-[#DBD4C2]/70" />
      <div className="space-y-4 p-6">
        <div className="h-7 w-3/4 animate-pulse rounded bg-[#DBD4C2]/70" />
        <div className="h-4 w-full animate-pulse rounded bg-[#F2EADA]" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-[#F2EADA]" />
        <div className="h-10 w-full animate-pulse rounded-full bg-[#F2EADA]" />
      </div>
    </div>
  );
}

export function CatalogCardGridSkeleton({ count = 3 }: { readonly count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <CatalogCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function PackagesLoadingSkeleton() {
  return (
    <section className="container-shell min-w-0 space-y-8 py-12 sm:py-16 lg:py-20" aria-label="Loading packages">
      <div className="surface-card h-56 animate-pulse bg-[#F2EADA]" />
      <CatalogCardGridSkeleton count={6} />
    </section>
  );
}
