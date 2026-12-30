import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice, type PublicPackageCard } from "@/lib/catalog-client";
import { ArrowRightIcon } from "@/components/ui/icons";
import { resolvePackageImage } from "@/lib/package-images";

type PackageCardProps = {
  pkg: PublicPackageCard;
};

export function PackageCard({ pkg }: PackageCardProps) {
  const categoryLabel = pkg.category || "Category not listed";
  const image = resolvePackageImage(pkg.id, pkg.image);

  return (
    <article className="anika-card surface-card group flex h-full flex-col overflow-hidden hover:border-[#F3AE58]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F2EADA]">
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
          <div className="flex h-full w-full items-center justify-center text-sm text-[#675A4A]">
            No package image
          </div>
        )}
        <div className="absolute left-4 top-4 rounded-full border border-[#F2EADA]/50 bg-[#F3AE58] px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-[#442E13] shadow-sm">
          {categoryLabel}
        </div>
        {pkg.availabilityStatus === "Unavailable" ? (
          <div className="absolute right-4 top-4 rounded-full border border-[#DE6F6F]/50 bg-[#FBE7E7] px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-[#8F3F3F] shadow-sm">
            Unavailable
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-[1.65rem] font-normal uppercase leading-tight tracking-[0.02em] text-[#442E13]">
          {pkg.name}
        </h3>
        <p className="mt-3 text-sm leading-7 text-[#675A4A]">{pkg.shortDescription}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#DBD4C2] pt-5 text-sm">
          <div>
            <dt className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#675A4A]">Price per person</dt>
            <dd className="mt-1.5 font-serif text-xl font-normal text-[#442E13]">
              {formatCatalogPrice(pkg.pricePerPerson)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#675A4A]">Minimum guests</dt>
            <dd className="mt-1.5 font-semibold text-[#442E13]">{pkg.minimumGuestCount} guests</dd>
          </div>
        </dl>

        <div className="mt-auto pt-6">
          <Link
            href={`/packages/${pkg.id}`}
            className="btn-secondary w-full"
            aria-label={`View details for ${pkg.name}`}
          >
            View package details
            <ArrowRightIcon className="anika-link-arrow h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
