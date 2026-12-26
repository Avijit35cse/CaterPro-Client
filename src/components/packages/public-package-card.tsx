import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  formatCatalogPrice,
  type PublicPackageCard as PublicPackageCardData,
} from "@/lib/catalog-client";

type PublicPackageCardProps = {
  pkg: PublicPackageCardData;
};

export function PublicPackageCard({ pkg }: PublicPackageCardProps) {
  const categoryLabel = pkg.category || "Category not listed";
  const detailsHref = `/packages/${pkg.id}`;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-forest/10 bg-[#fffdf8] shadow-[0_12px_35px_rgba(23,61,50,0.06)] transition duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-[0_22px_50px_rgba(23,61,50,0.12)]">
      <Link
        href={detailsHref}
        className="relative block aspect-[4/3] overflow-hidden bg-paper-strong"
        aria-label={`View details for ${pkg.name}`}
      >
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="public-image-zoom object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-ink-muted">
            No package image
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 max-w-[85%] rounded-full border border-white/50 bg-ivory/95 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-forest shadow-sm">
          {categoryLabel}
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-serif text-[1.75rem] font-medium leading-[1.15] tracking-[-0.025em] text-ink">
          <Link href={detailsHref} className="transition-colors hover:text-terracotta">
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-7 text-ink-muted">{pkg.shortDescription}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
          <div className="min-w-0">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Per person
            </dt>
            <dd className="mt-1.5 break-words font-serif text-xl font-semibold text-forest">
              {formatCatalogPrice(pkg.pricePerPerson)}
            </dd>
          </div>
          <div className="min-w-0 border-l border-line pl-4">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Minimum guests
            </dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink">
              {pkg.minimumGuestCount} guests
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-6">
          <Link
            href={detailsHref}
            className="inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-forest hover:text-ivory"
            aria-label={`View package details for ${pkg.name}`}
          >
            View package
            <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
