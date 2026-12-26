import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingRequestForm } from "@/components/packages/booking-request-form";
import { ArrowRightIcon, CheckIcon, LocationIcon, PhoneIcon } from "@/components/ui/icons";
import { CatalogMessage } from "@/components/ui/catalog-states";
import { formatCatalogPrice, getPackageById } from "@/lib/catalog-client";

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

  if (!result.ok && result.status === 404) {
    notFound();
  }

  if (!result.ok) {
    return (
      <main id="main-content" className="container-shell min-w-0 py-12 sm:py-16">
        <Link
          href="/packages"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"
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
  const primaryImage = pkg.images[0];
  const otherImages = pkg.images.slice(1);
  const business = pkg.managerBusinessInfo;

  return (
    <main id="main-content" className="min-w-0 bg-ivory">
      <section className="relative overflow-hidden border-b border-forest/10 bg-ivory">
        <div className="pointer-events-none absolute bottom-0 right-[7%] hidden h-24 w-24 border-b border-r border-gold/60 lg:block" aria-hidden="true" />
        <div className="container-shell py-10 sm:py-14 lg:py-16">
          <Link
            href="/packages"
            className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-forest transition-colors hover:text-terracotta"
          >
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to packages
          </Link>

          <div className="mt-7 min-w-0 max-w-4xl">
            <p className="section-kicker">{pkg.category || "Catering package"}</p>
            <h1 className="mt-5 break-words font-serif text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[1.03] tracking-[-0.04em] text-forest text-balance">
              {pkg.name}
            </h1>
            <p className="section-lead mt-5">{pkg.shortDescription}</p>
          </div>
        </div>
      </section>

      <section className="container-shell min-w-0 py-12 sm:py-16 lg:py-20">
        <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:gap-10 xl:gap-14">
          <div className="min-w-0 lg:col-start-1">
            <div className="overflow-hidden rounded-[1.5rem] border border-forest/10 bg-[#fffdf8] p-2.5 shadow-[0_20px_55px_rgba(23,61,50,0.09)] sm:p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem] bg-paper-strong">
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
                  <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-ink-muted">
                    No package image
                  </div>
                )}
              </div>
              {otherImages.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3" aria-label="Additional package images">
                  {otherImages.map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-[0.75rem] bg-paper-strong"
                    >
                      <Image
                        src={src}
                        alt={`${pkg.name} photo ${index + 2}`}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 30vw, 14vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="overflow-hidden rounded-[1.25rem] border border-forest/15 bg-[#fffdf8] shadow-[0_20px_50px_rgba(23,61,50,0.08)]">
              <div className="h-1 bg-terracotta" aria-hidden="true" />
              <div className="p-6 sm:p-7">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
                  Package pricing
                </p>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-6">
                  <div>
                    <p className="break-words font-serif text-[clamp(2rem,4vw,2.8rem)] font-semibold leading-none text-forest">
                      {formatCatalogPrice(pkg.pricePerPerson)}
                    </p>
                    <p className="mt-2 text-sm text-ink-muted">Fixed price per person</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-ink-muted">Category</dt>
                    <dd className="break-words text-right font-semibold text-ink">
                      {pkg.category || "Not listed"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-t border-line pt-4">
                    <dt className="text-ink-muted">Minimum guests</dt>
                    <dd className="shrink-0 font-semibold text-ink">
                      {pkg.minimumGuestCount} guests
                    </dd>
                  </div>
                </dl>

                <p className="field-hint mt-5 border-l-2 border-gold pl-3">
                  Your total is calculated from this per-person price and your
                  guest count when you submit the booking request.
                </p>

                <BookingRequestForm
                  packageId={pkg.id}
                  pricePerPerson={pkg.pricePerPerson}
                  minimumGuestCount={pkg.minimumGuestCount}
                />
              </div>
            </div>

            <div className="rounded-[1.25rem] border border-forest/10 bg-paper-strong/55 p-6 sm:p-7">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-terracotta">
                Provided by
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-forest">Catering business</h2>
              {business ? (
                <div className="mt-4 min-w-0 space-y-2 text-sm leading-7 text-ink-muted">
                  <p className="break-words font-semibold text-ink">
                    {business.businessName ?? business.managerName}
                  </p>
                  {business.businessName ? <p>Manager: {business.managerName}</p> : null}
                  {business.description ? <p className="break-words">{business.description}</p> : null}
                  {business.contactNumber ? (
                    <p className="flex items-start gap-2 break-words">
                      <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                      {business.contactNumber}
                    </p>
                  ) : null}
                  {business.address ? (
                    <p className="flex items-start gap-2 break-words">
                      <LocationIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                      {business.address}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-7 text-ink-muted">
                  Business information has not been provided for this package.
                </p>
              )}
            </div>
          </aside>

          <div className="min-w-0 space-y-7 lg:col-start-1">
            <section className="surface-card min-w-0 p-6 sm:p-8" aria-labelledby="overview-title">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
                The package
              </p>
              <h2 id="overview-title" className="mt-2 font-serif text-3xl font-medium text-forest">
                Overview
              </h2>
              <p className="mt-4 whitespace-pre-line break-words text-sm leading-8 text-ink-muted">
                {pkg.description}
              </p>
            </section>

            <section className="surface-card min-w-0 p-6 sm:p-8" aria-labelledby="menu-title">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-terracotta">
                What is included
              </p>
              <h2 id="menu-title" className="mt-2 font-serif text-3xl font-medium text-forest">
                Menu items
              </h2>
              {pkg.menuItems.length === 0 ? (
                <p className="mt-4 text-sm text-ink-muted">
                  No menu items have been listed for this package.
                </p>
              ) : (
                <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2">
                  {pkg.menuItems.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex min-w-0 items-start gap-3 rounded-[0.9rem] border border-line bg-ivory/70 p-3.5 text-sm"
                    >
                      <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-terracotta" />
                      {item.imageUrl ? (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[0.65rem] bg-paper-strong">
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
                        <p className="break-words font-semibold text-ink">{item.name}</p>
                        <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-terracotta">
                          {item.foodCategory}
                        </p>
                        {item.description ? (
                          <p className="mt-1.5 break-words text-xs leading-6 text-ink-muted">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {pkg.additionalInformation ? (
              <section className="rounded-[1.25rem] border border-gold/60 bg-gold/10 p-6 sm:p-8" aria-labelledby="additional-title">
                <h2 id="additional-title" className="font-serif text-2xl font-medium text-forest">
                  Additional package information
                </h2>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-ink-muted">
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
