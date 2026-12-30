import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import {
  formatCatalogPrice,
  type PublicPackageCard as PublicPackageCardData,
} from "@/lib/catalog-client";
import { resolvePackageImage } from "@/lib/package-images";

type PublicPackageCardProps = {
  pkg: PublicPackageCardData;
};

export function PublicPackageCard({ pkg }: PublicPackageCardProps) {
  const categoryLabel = pkg.category || "Category not listed";
  const detailsHref = `/packages/${pkg.id}`;
  const image = resolvePackageImage(pkg.id, pkg.image);

  return (
    <article className="anika-card package-tilt group flex h-full min-w-0 flex-col overflow-hidden rounded-[1rem] border border-[#DBD4C2] bg-white p-3 shadow-[0_18px_45px_rgba(68,46,19,0.08)] hover:border-[#F3AE58] hover:shadow-[0_28px_65px_rgba(68,46,19,0.15)]">
      <Link
        href={detailsHref}
        className="relative block aspect-[4/3] overflow-hidden rounded-[0.75rem] bg-[#E8E0CE]"
        aria-label={`View details for ${pkg.name}`}
      >
        {image ? (
          <Image
            src={image}
            alt={pkg.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="anika-card-image object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-[#675A4A]">
            No package image
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2b1c0b]/45 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 max-w-[85%] rounded-full border border-white/50 bg-[#F2EADA]/95 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#442E13] shadow-sm backdrop-blur-sm">
          {categoryLabel}
        </span>
        {pkg.availabilityStatus === "Unavailable" ? (
          <span className="absolute right-3 top-3 rounded-full border border-[#DE6F6F]/50 bg-[#FBE7E7] px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#8F3F3F] shadow-sm">
            Unavailable
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col px-3 pb-3 pt-5">
        <h3 className="font-serif text-[1.6rem] font-normal uppercase leading-[1.1] tracking-[0.02em] text-[#442E13]">
          <Link href={detailsHref} className="transition-colors hover:text-[#DE6F6F]">
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-2 text-sm leading-7 text-[#675A4A]">{pkg.shortDescription}</p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#DBD4C2] pt-5">
          <div className="min-w-0">
            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#675A4A]">
              Per person
            </dt>
            <dd className="mt-1.5 break-words font-serif text-xl font-normal text-[#442E13]">
              {formatCatalogPrice(pkg.pricePerPerson)}
            </dd>
          </div>
          <div className="min-w-0 border-l border-[#DBD4C2] pl-4">
            <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#675A4A]">
              Minimum guests
            </dt>
            <dd className="mt-2 text-sm font-semibold text-[#442E13]">
              {pkg.minimumGuestCount} guests
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-6">
          <Link
            href={detailsHref}
            className="inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-full bg-[#442E13] px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-[#F2EADA] transition-colors hover:bg-[#F3AE58] hover:text-[#442E13]"
            aria-label={`View package details for ${pkg.name}`}
          >
            View package
            <ArrowRightIcon className="anika-link-arrow h-4 w-4 shrink-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}
