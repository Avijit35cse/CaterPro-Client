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
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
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
      <div className="aspect-[4/3] animate-pulse bg-[#e7ddd0]" />
      <div className="space-y-4 p-6">
        <div className="h-7 w-3/4 animate-pulse rounded bg-[#e7ddd0]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#efe7db]" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-[#efe7db]" />
        <div className="h-10 w-full animate-pulse rounded bg-[#efe7db]" />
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
    <main id="main-content">
      <section className="border-b border-line bg-[linear-gradient(180deg,#f8f3ea_0%,#fbf7f1_100%)]">
        <div className="container-shell py-10 sm:py-14">
          <div className="h-10 w-2/3 animate-pulse rounded bg-[#e7ddd0]" />
          <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-[#efe7db]" />
        </div>
      </section>
      <section className="container-shell space-y-8 py-12 sm:py-16">
        <div className="surface-card h-56 animate-pulse bg-[#efe7db]" />
        <CatalogCardGridSkeleton count={6} />
      </section>
    </main>
  );
}
