import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice, type PublicPackageCard } from "@/lib/catalog-client";
import { ArrowRightIcon } from "@/components/ui/icons";

type PackageCardProps = {
  pkg: PublicPackageCard;
};

export function PackageCard({ pkg }: PackageCardProps) {
  const categoryLabel = pkg.category || "Category not listed";

  return (
    <article className="surface-card flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-[#e7ddd0]">
        {pkg.image ? (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-ink-muted">
            No package image
          </div>
        )}
        <div className="absolute left-4 top-4 rounded-full bg-paper/94 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">
          {categoryLabel}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-[1.7rem] leading-tight tracking-[-0.01em] text-ink">
          {pkg.name}
        </h3>
        <p className="mt-3 text-sm leading-7 text-ink-muted">{pkg.shortDescription}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-ink-muted">Price per person</dt>
            <dd className="mt-1 font-semibold text-ink">
              {formatCatalogPrice(pkg.pricePerPerson)}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Minimum guests</dt>
            <dd className="mt-1 font-semibold text-ink">{pkg.minimumGuestCount} guests</dd>
          </div>
        </dl>

        <div className="mt-6">
          <Link
            href={`/packages/${pkg.id}`}
            className="btn-secondary w-full"
            aria-label={`View details for ${pkg.name}`}
          >
            View package details
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
