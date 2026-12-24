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
      <main id="main-content" className="container-shell py-12 sm:py-16">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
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
    <main id="main-content">
      <section className="border-b border-line bg-[linear-gradient(180deg,#f8f3ea_0%,#fbf7f1_100%)]">
        <div className="container-shell py-10 sm:py-14">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            Back to packages
          </Link>

          <div className="mt-6 max-w-3xl">
            <p className="section-kicker">{pkg.category || "Catering package"}</p>
            <h1 className="section-title mt-3">{pkg.name}</h1>
            <p className="section-lead mt-4">{pkg.shortDescription}</p>
          </div>
        </div>
      </section>

      <section className="container-shell space-y-8 py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-6">
            <div className="surface-card overflow-hidden p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[0.8rem] bg-[#e7ddd0]">
                {primaryImage ? (
                  <Image
                    src={primaryImage}
                    alt={pkg.name}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-ink-muted">
                    No package image
                  </div>
                )}
              </div>
              {otherImages.length > 0 ? (
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {otherImages.map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-[0.6rem] bg-[#e7ddd0]"
                    >
                      <Image
                        src={src}
                        alt={`${pkg.name} photo ${index + 2}`}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 30vw, 15vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Package overview</h2>
              <p className="mt-3 text-sm leading-8 text-ink-muted">{pkg.description}</p>
            </div>

            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Menu items</h2>
              {pkg.menuItems.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  No menu items have been listed for this package.
                </p>
              ) : (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {pkg.menuItems.map((item) => (
                    <li
                      key={item.menuItemId}
                      className="flex items-start gap-2 rounded-xl border border-line bg-paper/60 p-3 text-sm"
                    >
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div>
                        <p className="font-semibold text-ink">
                          {item.name}
                          <span className="ml-2 text-xs font-normal text-ink-muted">
                            {item.foodCategory}
                          </span>
                        </p>
                        {item.description ? (
                          <p className="mt-1 text-xs leading-6 text-ink-muted">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {pkg.additionalInformation ? (
              <div className="surface-card p-6 sm:p-7">
                <h2 className="font-serif text-2xl text-ink">Additional package info</h2>
                <p className="mt-3 text-sm leading-7 text-ink-muted">
                  {pkg.additionalInformation}
                </p>
              </div>
            ) : null}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="surface-card p-6 sm:p-7">
              <h2 className="font-serif text-2xl text-ink">Pricing summary</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <dt className="text-ink-muted">Category</dt>
                  <dd className="font-semibold text-ink">
                    {pkg.category || "Not listed"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <dt className="text-ink-muted">Price per person</dt>
                  <dd className="font-semibold text-ink">
                    {formatCatalogPrice(pkg.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-muted">Minimum guests</dt>
                  <dd className="font-semibold text-ink">
                    {pkg.minimumGuestCount} guests
                  </dd>
                </div>
              </dl>

              <p className="field-hint mt-5">
                Total booking amounts are calculated by the backend from the
                booking-time price snapshot. Package visibility and availability
                rules are still pending confirmation.
              </p>

              <BookingRequestForm
                packageId={pkg.id}
                pricePerPerson={pkg.pricePerPerson}
                minimumGuestCount={pkg.minimumGuestCount}
              />
            </div>

            <div className="surface-card p-6">
              <h2 className="text-base font-bold text-ink">Catering business</h2>
              {business ? (
                <div className="mt-3 space-y-2 text-sm leading-7 text-ink-muted">
                  <p className="font-semibold text-ink">
                    {business.businessName ?? business.managerName}
                  </p>
                  {business.businessName ? (
                    <p>Manager: {business.managerName}</p>
                  ) : null}
                  {business.description ? <p>{business.description}</p> : null}
                  {business.contactNumber ? (
                    <p className="flex items-center gap-2">
                      <PhoneIcon className="h-4 w-4 shrink-0 text-brand" />
                      {business.contactNumber}
                    </p>
                  ) : null}
                  {business.address ? (
                    <p className="flex items-start gap-2">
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
        </div>
      </section>
    </main>
  );
}
