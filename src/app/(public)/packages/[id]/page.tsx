import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingRequestForm } from "@/components/packages/booking-request-form";
import { WishlistToggleButton } from "@/components/wishlist/wishlist-toggle-button";
import { ArrowRightIcon, CheckIcon, LocationIcon, PhoneIcon } from "@/components/ui/icons";
import { CatalogMessage } from "@/components/ui/catalog-states";
import { formatCatalogPrice, getPackageById } from "@/lib/catalog-client";
import { normalizeCaterManagerBusinessName } from "@/lib/business-branding";
import { resolvePackageImages } from "@/lib/package-images";

export const dynamic = "force-dynamic";

type PackageDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PackageDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getPackageById(id);
  if (result.ok) {
    return {
      title: result.data.name,
      description: result.data.shortDescription,
    };
  }
  return { title: "Package not found", description: "CaterPro package details." };
}

export default async function PackageDetailPage({ params }: PackageDetailPageProps) {
  const { id } = await params;
  const result = await getPackageById(id);

  if (!result.ok && (result.status === 404 || result.status === 422)) {
    notFound();
  }

  if (!result.ok) {
    return (
      <main id="main-content" className="container-shell min-w-0 bg-[#F2EADA] py-12 sm:py-16">
        <Link
          href="/packages"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#442E13] hover:underline"
        >
          <ArrowRightIcon className="h-4 w-4 rotate-180" />
          Back to packages
        </Link>
        <div className="mt-8">
          <CatalogMessage
            title="Package details are temporarily unavailable"
            description={result.message}
            action={{ label: "Back to packages", href: "/packages" }}
          />
        </div>
      </main>
    );
  }

  const pkg = result.data;
  const images = resolvePackageImages(pkg.id, pkg.images);
  const primaryImage = images[0];
  const otherImages = images.slice(1);
  const business = pkg.managerBusinessInfo;
  const businessName = business
    ? normalizeCaterManagerBusinessName(business.businessName ?? business.managerName)
    : null;
  const managerName = business
    ? normalizeCaterManagerBusinessName(business.managerName)
    : null;

  return (
    <main id="main-content" className="min-w-0 bg-[#F2EADA]">
      <section className="relative overflow-hidden bg-[#442E13] text-[#F2EADA]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_16%,rgba(243,174,88,0.22),transparent_24rem),radial-gradient(circle_at_4%_95%,rgba(222,111,111,0.12),transparent_22rem)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 hidden h-96 w-96 rounded-full border border-[#F3AE58]/20 lg:block" aria-hidden="true" />
        <div className="container-shell relative py-12 sm:py-16 lg:py-20">
          <Link
            href="/packages"
            className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EADA]/75 transition-colors hover:text-[#F3AE58]"
          >
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to packages
          </Link>

          <div className="anika-reveal mt-7 min-w-0 max-w-4xl">
            <p className="section-kicker public-eyebrow-light">{pkg.category || "Catering package"}</p>
            <h1 className="mt-5 break-words font-serif text-[clamp(2.5rem,5.7vw,5rem)] font-normal uppercase leading-[1.02] tracking-[0.015em] text-[#F2EADA] text-balance">
              {pkg.name}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[#F2EADA]/72">{pkg.shortDescription}</p>
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent" aria-hidden="true" />
      </section>

      <section className="container-shell min-w-0 py-14 sm:py-18 lg:py-20">
        <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:gap-10 xl:gap-14">
          <div className="anika-reveal-left min-w-0 lg:col-start-1">
            <div className="overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-white p-2.5 shadow-[0_24px_60px_rgba(68,46,19,0.12)] sm:p-3">
              <div className="anika-photo-frame aspect-[4/3] rounded-[0.65rem]">
                {primaryImage ? (
                  <Image
                    src={primaryImage}
                    alt={pkg.name}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-[#675A4A]">
                    No package image
                  </div>
                )}
              </div>
              {otherImages.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3" aria-label="Additional package images">
                  {otherImages.map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-[0.55rem] border border-[#DBD4C2] bg-[#F2EADA]"
                    >
                      <Image
                        src={src}
                        alt={`${pkg.name} photo ${index + 2}`}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 30vw, 14vw"
                        className="object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <aside className="anika-reveal-right min-w-0 space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-white shadow-[0_24px_60px_rgba(68,46,19,0.1)]">
              <div className="h-1.5 bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-[#F3AE58]" aria-hidden="true" />
              <div className="p-6 sm:p-7">
                <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                  Package pricing
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#DBD4C2] pb-6">
                  <div>
                    <p className="break-words font-serif text-[clamp(2rem,4vw,2.8rem)] font-normal leading-none text-[#442E13]">
                      {formatCatalogPrice(pkg.pricePerPerson)}
                    </p>
                    <p className="mt-2 text-sm text-[#675A4A]">Fixed price per person</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[#675A4A]">Category</dt>
                    <dd className="break-words text-right font-semibold text-[#442E13]">
                      {pkg.category || "Not listed"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-t border-[#DBD4C2] pt-4">
                    <dt className="text-[#675A4A]">Minimum guests</dt>
                    <dd className="shrink-0 font-semibold text-[#442E13]">
                      {pkg.minimumGuestCount} guests
                    </dd>
                  </div>
                </dl>

                <p className="field-hint mt-5 border-l-2 border-[#F3AE58] pl-3">
                  Your total is calculated from this per-person price and your
                  guest count when you submit the booking request.
                </p>

                <BookingRequestForm
                  packageId={pkg.id}
                  pricePerPerson={pkg.pricePerPerson}
                  minimumGuestCount={pkg.minimumGuestCount}
                  availabilityStatus={pkg.availabilityStatus}
                />
                <div className="mt-4">
                  <WishlistToggleButton packageId={pkg.id} />
                </div>
              </div>
            </div>

            <div className="rounded-[0.875rem] border border-[#DBD4C2] bg-[#F8F1E5] p-6 sm:p-7">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.18em] text-[#DE6F6F]">
                Provided by
              </p>
              <h2 className="mt-2 font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                Catering business
              </h2>
              {business ? (
                <div className="mt-4 min-w-0 space-y-2 text-sm leading-7 text-[#675A4A]">
                  <p className="break-words font-semibold text-[#442E13]">
                    {businessName}
                  </p>
                  {business.businessName ? <p>Manager: {managerName}</p> : null}
                  {business.description ? <p className="break-words">{business.description}</p> : null}
                  {business.contactNumber ? (
                    <p className="flex items-start gap-2 break-words">
                      <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-[#F3AE58]" />
                      {business.contactNumber}
                    </p>
                  ) : null}
                  {business.address ? (
                    <p className="flex items-start gap-2 break-words">
                      <LocationIcon className="mt-1 h-4 w-4 shrink-0 text-[#F3AE58]" />
                      {business.address}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-7 text-[#675A4A]">
                  Business information has not been provided for this package.
                </p>
              )}
            </div>
          </aside>

          <div className="min-w-0 space-y-7 lg:col-start-1">
            <section className="surface-card min-w-0 p-6 sm:p-8" aria-labelledby="overview-title">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                The package
              </p>
              <h2 id="overview-title" className="mt-2 font-serif text-3xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                Overview
              </h2>
              <p className="mt-4 whitespace-pre-line break-words text-sm leading-8 text-[#675A4A]">
                {pkg.description}
              </p>
            </section>

            <section className="surface-card min-w-0 p-6 sm:p-8" aria-labelledby="menu-title">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                What is included
              </p>
              <h2 id="menu-title" className="mt-2 font-serif text-3xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                Menu items
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#675A4A]">
                Individual item prices are informational only. The package price of{" "}
                <strong>{formatCatalogPrice(pkg.pricePerPerson)} per person</strong> is fixed
                and is not calculated by summing these items.
              </p>
              {pkg.menuItems.length === 0 ? (
                <p className="mt-4 text-sm text-[#675A4A]">
                  No menu items have been listed for this package.
                </p>
              ) : (
                <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2">
                  {pkg.menuItems.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex min-w-0 items-start gap-3 rounded-[0.75rem] border border-[#DBD4C2] bg-[#F8F1E5] p-3.5 text-sm transition-colors hover:border-[#F3AE58]"
                    >
                      <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-[#F3AE58]" />
                      {item.imageUrl ? (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[0.55rem] bg-[#F2EADA]">
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-[#442E13]">{item.name}</p>
                        <p className="mt-0.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-[#DE6F6F]">
                          {item.foodCategory}
                        </p>
                        {item.description ? (
                          <p className="mt-1.5 break-words text-xs leading-6 text-[#675A4A]">
                            {item.description}
                          </p>
                        ) : null}
                        {item.price ? (
                          <p className="mt-1.5 text-xs font-semibold text-[#442E13]">
                            Item price: {formatCatalogPrice(item.price)}{" "}
                            <span className="font-normal text-[#675A4A]">(informational)</span>
                          </p>
                        ) : (
                          <p className="mt-1.5 text-xs text-[#675A4A]">
                            Included in the fixed package price
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {pkg.additionalInformation ? (
              <section className="rounded-[0.875rem] border border-[#F3AE58]/60 bg-[#FCE9D2] p-6 sm:p-8" aria-labelledby="additional-title">
                <h2 id="additional-title" className="font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                  Additional package information
                </h2>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[#675A4A]">
                  {pkg.additionalInformation}
                </p>
              </section>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
