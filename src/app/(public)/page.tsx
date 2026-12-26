import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicPackageCard } from "@/components/packages/public-package-card";
import { CatalogCardGridSkeleton, CatalogMessage } from "@/components/ui/catalog-states";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { getCategories, getFeaturedPackages } from "@/lib/catalog-client";

export const dynamic = "force-dynamic";

const REASONS = [
  {
    title: "Pricing you can read at a glance",
    description:
      "Every package presents its fixed per-person price and minimum guest requirement before you request a booking.",
  },
  {
    title: "Menus with the details included",
    description:
      "Compare package descriptions and embedded menu items so you can make an informed choice for your event.",
  },
  {
    title: "A clear path from request to service",
    description:
      "Booking status and event progress are tracked separately, giving each stage a clear place in your account.",
  },
];

const STEPS = [
  {
    title: "Explore the collection",
    description: "Search the live catalog and refine packages by category, price, and guest minimum.",
  },
  {
    title: "Request your package",
    description: "Share your event details through the booking form for the catering manager to review.",
  },
  {
    title: "Follow every stage",
    description: "Return to your account to follow booking status and event progress as they change.",
  },
];

export default function Home() {
  return (
    <main id="main-content" className="min-w-0">
      <section className="relative overflow-hidden border-b border-forest/10 bg-ivory">
        <div className="pointer-events-none absolute right-0 top-0 hidden h-full w-1/3 border-l border-forest/5 lg:block" />
        <div className="container-shell relative grid min-w-0 gap-12 py-14 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16 lg:py-24">
          <div className="public-enter min-w-0">
            <p className="section-kicker">Catering, thoughtfully arranged</p>
            <h1 className="mt-6 max-w-2xl font-serif text-[clamp(2.8rem,6.2vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.045em] text-forest text-balance">
              A clearer way to cater your next occasion.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-ink-muted sm:text-lg">
              Explore fixed-price menus, compare per-person pricing, and send
              booking requests to catering managers—all in one considered place.
            </p>

            <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">
              <Link href="/packages" className="btn-primary w-fit">
                Explore packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/register" className="btn-secondary w-fit">
                Create an account
              </Link>
            </div>

            <ul className="mt-10 grid gap-3 border-t border-forest/15 pt-6 text-sm text-ink-muted sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {["Fixed-price packages", "Menu details upfront", "Clear booking progress"].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="public-enter public-enter-delay relative min-w-0 lg:pl-8">
            <div className="absolute -left-3 top-8 hidden h-[calc(100%-4rem)] w-px bg-gold lg:block" />
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-forest shadow-[0_30px_70px_rgba(23,61,50,0.18)] lg:aspect-[4/5]">
              <Image
                src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1600&q=85"
                alt="A chef carefully plating dishes for a catered gathering"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="public-image-zoom object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/5 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-[1.1rem] border border-white/25 bg-forest/75 p-5 text-ivory backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:max-w-sm sm:p-6">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold">
                  Clear from the start
                </p>
                <p className="mt-2 font-serif text-2xl leading-snug">
                  Package, menu, price, and guest minimum—together.
                </p>
              </div>
            </div>
            <p className="mt-4 flex items-center justify-between gap-4 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              <span>CaterPro marketplace</span>
              <span className="h-px min-w-8 flex-1 bg-gold" aria-hidden="true" />
              <span>For your gathering</span>
            </p>
          </div>
        </div>
      </section>

      <section
        id="featured-packages"
        className="border-b border-forest/10 bg-[#fffdf8]"
        aria-labelledby="featured-title"
      >
        <div className="container-shell py-20 sm:py-24 lg:py-28">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="section-kicker">Featured packages</p>
              <h2 id="featured-title" className="section-title mt-5">
                Menus worth gathering around.
              </h2>
              <p className="section-lead mt-5">
                Discover packages featured by CaterPro managers, with pricing
                and guest requirements presented upfront.
              </p>
            </div>
            <Link href="/packages" className="btn-secondary w-fit shrink-0">
              View all packages
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <Suspense fallback={<div className="mt-12"><CatalogCardGridSkeleton /></div>}>
            <FeaturedPackages />
          </Suspense>

          <p className="mt-8 max-w-2xl text-xs leading-6 text-ink-muted">
            Prices are fixed per person in BDT. Final booking totals are
            calculated by the backend from the package price at booking time.
          </p>
        </div>
      </section>

      <section className="bg-forest text-ivory" aria-labelledby="categories-title">
        <div className="container-shell py-20 sm:py-24 lg:py-28">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="section-kicker public-eyebrow-light">Event categories</p>
              <h2 id="categories-title" className="mt-5 max-w-xl font-serif text-[clamp(2.25rem,4.5vw,4rem)] font-medium leading-[1.08] tracking-[-0.035em] text-balance">
                Find the right setting for your event.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-white/70 lg:justify-self-end">
              Browse the live category collection, then continue to the
              packages associated with your selection.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-12 grid gap-px overflow-hidden rounded-[1.25rem] border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="h-48 animate-pulse bg-forest" />
                ))}
              </div>
            }
          >
            <EventCategories />
          </Suspense>
        </div>
      </section>

      <section className="border-b border-forest/10 bg-ivory" aria-labelledby="why-title">
        <div className="container-shell grid min-w-0 gap-12 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20 lg:py-28">
          <div className="group relative min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-paper-strong">
              <Image
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85"
                alt="An elegantly arranged dining table prepared for guests"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="public-image-zoom object-cover"
              />
            </div>
            <div className="absolute bottom-0 right-0 hidden w-40 border-b border-r border-gold pb-5 pr-5 sm:block" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <p className="section-kicker">Why choose CaterPro</p>
            <h2 id="why-title" className="section-title mt-5">
              Thoughtful planning begins with clear details.
            </h2>
            <div className="mt-9 divide-y divide-line border-y border-line">
              {REASONS.map((reason) => (
                <article key={reason.title} className="grid gap-3 py-6 sm:grid-cols-[2rem_1fr] sm:gap-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-terracotta/40 bg-accent-soft text-terracotta">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-forest">{reason.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-ink-muted">{reason.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-forest/10 bg-[#fffdf8]" aria-labelledby="process-title">
        <div className="container-shell py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="section-kicker">From discovery to service</p>
            <h2 id="process-title" className="section-title mt-5">
              Three clear steps. One place to follow them.
            </h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => (
              <article key={step.title} className="border-t border-forest/25 pt-6">
                <span className="font-serif text-4xl text-terracotta">0{index + 1}</span>
                <h3 className="mt-5 font-serif text-2xl font-medium text-forest">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-ink-muted">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20 sm:py-24" aria-labelledby="cta-title">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-forest px-6 py-12 text-ivory sm:px-10 sm:py-16 lg:px-16">
            <div className="pointer-events-none absolute bottom-0 right-0 h-40 w-40 border-b border-r border-gold/35" aria-hidden="true" />
            <div className="relative grid gap-9 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="max-w-3xl">
                <p className="section-kicker public-eyebrow-light">Begin planning</p>
                <h2 id="cta-title" className="mt-5 font-serif text-[clamp(2.25rem,4.5vw,4rem)] font-medium leading-[1.08] tracking-[-0.035em] text-balance">
                  Bring your next gathering into focus.
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-8 text-white/70">
                  Browse the live collection, compare what each package
                  includes, and submit your event details when you are ready.
                </p>
              </div>
              <div className="flex flex-col gap-3 min-[420px]:flex-row lg:flex-col">
                <Link
                  href="/packages"
                  className="inline-flex min-h-[3.125rem] w-fit items-center justify-center gap-2 rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-forest transition-colors hover:bg-gold"
                >
                  Explore packages
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[3.125rem] w-fit items-center justify-center rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  Contact CaterPro
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

async function FeaturedPackages() {
  const featuredResult = await getFeaturedPackages({ limit: "3" });

  if (!featuredResult.ok) {
    return (
      <div className="mt-12">
        <CatalogMessage
          title="Featured packages are temporarily unavailable"
          description={featuredResult.message}
        />
      </div>
    );
  }

  if (featuredResult.data.length === 0) {
    return (
      <div className="mt-12">
        <CatalogMessage
          title="No featured packages yet"
          description="Featured packages will appear here once managers mark packages as featured."
          action={{ label: "Browse all packages", href: "/packages" }}
        />
      </div>
    );
  }

  return (
    <div className="mt-12 grid min-w-0 gap-7 md:grid-cols-2 xl:grid-cols-3">
      {featuredResult.data.map((pkg) => (
        <PublicPackageCard key={pkg.id} pkg={pkg} />
      ))}
    </div>
  );
}

async function EventCategories() {
  const categoriesResult = await getCategories({ limit: "6" });

  if (!categoriesResult.ok) {
    return (
      <div className="mt-12 rounded-[1.25rem] border border-white/20 p-7" role="status">
        <h3 className="font-serif text-2xl">Categories are temporarily unavailable</h3>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">{categoriesResult.message}</p>
        <Link href="/packages" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold hover:underline">
          Browse all packages
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (categoriesResult.data.length === 0) {
    return (
      <div className="mt-12 rounded-[1.25rem] border border-white/20 p-7" role="status">
        <h3 className="font-serif text-2xl">No categories have been published yet</h3>
        <p className="mt-3 text-sm leading-7 text-white/70">
          You can still explore the complete live package collection.
        </p>
        <Link href="/packages" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold hover:underline">
          Browse all packages
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-12 grid gap-px overflow-hidden rounded-[1.25rem] border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
      {categoriesResult.data.map((category, index) => (
        <Link
          key={category.id}
          href={`/packages?categoryId=${encodeURIComponent(category.id)}`}
          className="group flex min-h-48 min-w-0 flex-col justify-between bg-forest p-6 transition-colors hover:bg-[#214b3f] sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="font-serif text-3xl text-gold/80">{String(index + 1).padStart(2, "0")}</span>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-8">
            <h3 className="break-words font-serif text-2xl font-medium">{category.name}</h3>
            {category.description ? (
              <p className="mt-2 text-sm leading-6 text-white/65">{category.description}</p>
            ) : null}
          </div>
        </Link>
      ))}
    </div>
  );
}
