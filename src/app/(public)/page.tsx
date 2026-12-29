import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicPackageCard } from "@/components/packages/public-package-card";
import { CatalogCardGridSkeleton, CatalogMessage } from "@/components/ui/catalog-states";
import { AnimatedStat } from "@/components/ui/animated-stat";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import { getCategories, getFeaturedPackages, getTestimonials } from "@/lib/catalog-client";
import {
  getTestimonialCardKey,
  resolveTestimonialSectionState,
} from "@/lib/testimonial-presentation";

export const dynamic = "force-dynamic";

const REASONS = [
  {
    title: "Admin-approved catering managers",
    description:
      "Catering Manager access is granted only after an Admin reviews a manager access request and approves the account.",
  },
  {
    title: "Complete package and menu details",
    description:
      "Compare package descriptions, embedded menu items, fixed per-person pricing, and minimum guest requirements before requesting a booking.",
  },
  {
    title: "Transparent fixed pricing",
    description:
      "Every package shows its per-person price upfront, and booking totals are calculated by the backend from the booking-time price snapshot.",
  },
  {
    title: "Clear booking management",
    description:
      "Booking status and event progress are tracked separately so customers can follow each stage from request to completion in their account.",
  },
  {
    title: "Backend-verified online payments",
    description:
      "Online card payments use Stripe Checkout and become available only after the event is marked Completed, with successful payment verified server-side.",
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

const CUISINES = [
  {
    name: "Bangladeshi",
    subtitle: "Heritage wedding & celebration feast",
    image: "/images/bangladeshi-wedding-feast.webp",
    alt: "Authentic Bangladeshi wedding feast with kacchi biryani, polao, chicken roast, mutton rezala, borhani and traditional desserts",
    items: [
      "Kacchi Biryani",
      "Polao",
      "Chicken Roast",
      "Mutton Rezala",
      "Beef Bhuna",
      "Borhani",
      "Jorda",
      "Firni",
    ],
  },
  {
    name: "Indian",
    subtitle: "Rich, aromatic & generous",
    image: "/images/indian-catering-feast.webp",
    alt: "Authentic Indian catering spread with chicken biryani, butter chicken, chicken tikka, paneer butter masala, naan and Indian sweets",
    items: [
      "Chicken Biryani",
      "Butter Chicken",
      "Chicken Tikka",
      "Paneer Butter Masala",
      "Naan",
      "Gulab Jamun",
      "Rasmalai",
    ],
  },
  {
    name: "Chinese",
    subtitle: "Wok-fired favorites for every table",
    image: "/images/chinese-catering-feast.webp",
    alt: "Authentic Chinese catering feast with fried rice, chicken chow mein, chicken chili, sweet and sour chicken, Chinese vegetables, Thai soup and a Chinese platter",
    items: [
      "Fried Rice",
      "Chicken Chow Mein",
      "Chicken Chili",
      "Sweet and Sour Chicken",
      "Chinese Vegetable",
      "Chinese Platter",
      "Thai Soup",
    ],
  },
];

const SERVICES = [
  {
    title: "Wedding Catering",
    description:
      "Celebration menus for weddings, receptions and family traditions, matched to live packages and guest minimums.",
    image: "/images/bangladeshi-wedding-buffet.webp",
    alt: "Traditional Bangladeshi wedding buffet with biryani, roast and desserts",
    tag: "01",
  },
  {
    title: "Corporate Catering",
    description:
      "Polished lunch and event spreads for meetings, offices and company gatherings, with clear per-person pricing.",
    image: "/images/event-corporate-catering.webp",
    alt: "Corporate event catering buffet with Indian and Bangladeshi dishes",
    tag: "02",
  },
  {
    title: "Birthday & Private Events",
    description:
      "Warm, generous menus for birthdays, anniversaries and intimate private celebrations with easy booking requests.",
    image: "/images/event-birthday-catering.webp",
    alt: "Birthday and private event catering spread with biryani, tikka and desserts",
    tag: "03",
  },
  {
    title: "Buffet Catering",
    description:
      "Buffet-style spreads with Bangladeshi, Indian and Chinese selections for larger gatherings and family feasts.",
    image: "/images/event-family-gathering.webp",
    alt: "Buffet catering spread for a family gathering with biryani, roast and curries",
    tag: "04",
  },
];

const EVENT_COLLECTIONS = [
  {
    title: "Wedding Catering",
    image: "/images/bangladeshi-wedding-buffet.webp",
    alt: "Traditional Bangladeshi wedding catering buffet with biryani, roast and desserts",
  },
  {
    title: "Corporate Events",
    image: "/images/event-corporate-catering.webp",
    alt: "Elegant corporate event catering spread with Bangladeshi and Indian dishes",
  },
  {
    title: "Birthday Parties",
    image: "/images/event-birthday-catering.webp",
    alt: "Festive birthday party catering spread with biryani, tikka and Indian desserts",
  },
  {
    title: "Family Gatherings",
    image: "/images/event-family-gathering.webp",
    alt: "Warm family gathering feast with kacchi biryani, roast chicken and traditional curries",
  },
  {
    title: "Anniversary & Special Events",
    image: "/images/event-anniversary-catering.webp",
    alt: "Elegant anniversary dinner catering spread with Bangladeshi and Indian cuisine",
  },
];

function LeafDecoration({ className }: { readonly className: string }) {
  return (
    <svg
      viewBox="0 0 130 86"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 68C20 25 61 8 122 10C108 57 66 80 8 68Z"
        fill="currentColor"
      />
      <path
        d="M14 64C43 49 76 30 116 14"
        stroke="#F2EADA"
        strokeOpacity="0.55"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M40 52C36 43 35 34 40 26M63 40C60 31 61 23 67 16M84 29C84 22 87 17 93 13"
        stroke="#F2EADA"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <main id="main-content" className="min-w-0 bg-[#F2EADA]">
      <section className="relative isolate flex min-h-[min(88vh,840px)] items-center overflow-hidden bg-[#442E13] text-[#F2EADA]">
        <Image
          src="/images/bangladeshi-wedding-feast.webp"
          alt="Authentic Bangladeshi wedding feast with kacchi biryani, chicken roast, mutton rezala, borhani and traditional desserts"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="anika-parallax object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(39,25,9,0.74)_0%,rgba(68,46,19,0.58)_42%,rgba(39,25,9,0.9)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(243,174,88,0.16),transparent_34rem)]" />

        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          <div className="anika-decor-float anika-float-slow absolute left-[6%] top-[20%] h-20 w-20 rounded-full border border-[#F3AE58]/40 sm:h-28 sm:w-28 lg:left-[7%] lg:top-[24%] lg:h-36 lg:w-36" />
          <div className="anika-decor-float anika-float-fast absolute right-[8%] top-[17%] h-4 w-4 rounded-full bg-[#DE6F6F]/85 shadow-[0_0_22px_rgba(222,111,111,0.65)] sm:h-5 sm:w-5" />
          <div className="anika-decor-float anika-float-delayed absolute left-[18%] top-[12%] h-2.5 w-2.5 rounded-full bg-[#F3AE58]" />
          <div className="anika-decor-float anika-float-delayed absolute bottom-[27%] right-[18%] h-3 w-3 rounded-full bg-[#F3AE58]/80" />

          <LeafDecoration className="anika-leaf anika-leaf-1 absolute left-[3%] top-[27%] h-16 w-24 sm:h-20 sm:w-28 lg:left-[5%] lg:top-[30%] lg:h-28 lg:w-40" />
          <LeafDecoration className="anika-leaf anika-leaf-2 absolute right-[5%] top-[30%] h-12 w-20 sm:h-16 sm:w-24 lg:right-[4%] lg:top-[32%] lg:h-24 lg:w-36" />
          <LeafDecoration className="anika-leaf anika-leaf-3 absolute bottom-[19%] left-[9%] h-10 w-16 sm:h-14 sm:w-20 lg:bottom-[21%] lg:left-[12%] lg:h-20 lg:w-28" />
          <LeafDecoration className="anika-leaf anika-leaf-4 absolute right-[24%] top-[15%] hidden h-12 w-20 sm:block lg:right-[25%] lg:h-16 lg:w-24" />

          <div className="anika-decor-float anika-float-fast absolute bottom-[23%] left-[6%] hidden h-24 w-24 overflow-hidden rounded-full border-4 border-[#F2EADA] bg-[#442E13] shadow-[0_18px_45px_rgba(20,12,4,0.4)] sm:block lg:bottom-[25%] lg:left-[8%] lg:h-28 lg:w-28">
            <Image
              src="/images/chinese-catering-feast.webp"
              alt="Chinese catering feast with fried rice, chow mein and dumplings"
              fill
              unoptimized
              sizes="112px"
              className="object-cover"
            />
          </div>

          <div className="anika-plate-float absolute bottom-24 right-1 z-20 h-24 w-24 sm:bottom-9 sm:right-8 sm:h-40 sm:w-40 lg:bottom-14 lg:right-[7%] lg:h-52 lg:w-52">
            <div className="anika-plate-spin relative h-full w-full rounded-full border-[6px] border-[#F2EADA] bg-[#442E13] shadow-[0_26px_65px_rgba(20,12,4,0.5)] sm:border-[8px]">
              <Image
                src="/images/indian-catering-feast.webp"
                alt="Indian catering spread with biryani, curries and desserts"
                fill
                unoptimized
                sizes="208px"
                className="rounded-full object-cover"
              />
              <span className="absolute inset-0 rounded-full border-2 border-[#F3AE58]/70" />
            </div>
            <span className="anika-decor-float anika-float-fast absolute -left-2 -top-1 h-4 w-4 rounded-full bg-[#DE6F6F] shadow-[0_6px_16px_rgba(222,111,111,0.5)]" />
            <span className="anika-decor-float anika-float-delayed absolute -right-1 bottom-5 h-3 w-3 rounded-full bg-[#F3AE58]" />
          </div>
        </div>

        <div className="container-shell relative z-20 pb-[7.25rem] pt-20 sm:pb-44 sm:pt-28 lg:pb-48 lg:pt-36">
          <div className="mx-auto max-w-5xl text-center">
            <p className="anika-hero-enter text-[0.7rem] font-bold uppercase tracking-[0.28em] text-[#F3AE58]">
              ✦ Catering, thoughtfully arranged ✦
            </p>
            <h1 className="anika-hero-enter anika-hero-delay-1 mt-4 font-serif text-[clamp(2.9rem,7vw,6.4rem)] font-normal uppercase leading-[0.98] tracking-[0.01em] text-[#F2EADA] text-balance sm:mt-6">
              Creation of memorable events.
            </h1>
            <p className="anika-hero-enter anika-hero-delay-2 mx-auto mt-5 max-w-2xl text-base leading-8 text-[#F2EADA]/78 sm:mt-7 sm:text-lg sm:leading-9">
              Explore authentic Bangladeshi, Indian and Chinese menus, compare clear per-person
              pricing, and connect with trusted catering teams for every occasion.
            </p>
            <div className="anika-hero-enter anika-hero-delay-3 mt-7 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row">
              <Link href="/packages" className="btn-primary w-fit">
                Explore packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/register?next=%2Fdashboard%2Fcustomer%2Fprofile"
                className="w-fit rounded-full border border-[#F2EADA]/35 px-6 py-3 text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#F2EADA] transition-all hover:-translate-y-0.5 hover:border-[#F3AE58] hover:text-[#F3AE58]"
              >
                Become a Catering Partner
              </Link>
            </div>
            <ul className="anika-hero-enter anika-hero-delay-4 mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#F2EADA]/15 pt-6 text-xs font-semibold uppercase tracking-[0.1em] text-[#F2EADA]/72 sm:mt-12 sm:pt-7 sm:tracking-[0.16em]">
              {["Fixed-price packages", "Menus upfront", "Clear booking progress"].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="anika-diamond" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </section>

      <section className="relative overflow-hidden border-b border-[#DBD4C2] bg-[#F2EADA] py-20 sm:py-24 lg:py-28" aria-labelledby="intro-title">
        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
            <div className="anika-reveal-left relative mx-auto w-full max-w-2xl pb-14 lg:pb-16">
              <div className="absolute -left-4 top-8 hidden h-[78%] w-[72%] rounded-[0.875rem] border border-[#DBD4C2] bg-white/70 sm:block" aria-hidden="true" />
              <div className="relative grid grid-cols-[1.3fr_0.7fr] items-start gap-4 sm:gap-5">
                <div className="anika-clip-reveal anika-photo-frame aspect-[4/5] shadow-[0_28px_65px_rgba(68,46,19,0.18)]">
                  <Image
                    src="/images/bangladeshi-wedding-buffet.webp"
                    alt="Bangladeshi wedding buffet with polao, roast and traditional curries"
                    fill
                    loading="eager"
                    unoptimized
                    sizes="(max-width: 1024px) 62vw, 32vw"
                    className="anika-card-image object-cover"
                  />
                </div>
                <div className="relative mt-10 space-y-4 sm:mt-16 sm:space-y-5">
                  <div className="anika-clip-reveal anika-photo-frame aspect-[3/4] shadow-[0_20px_45px_rgba(68,46,19,0.16)]">
                    <Image
                      src="/images/indian-catering-feast.webp"
                      alt="Indian catering spread with biryani, curries and desserts"
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 28vw, 14vw"
                      className="anika-card-image object-cover"
                    />
                  </div>
                  <div className="anika-photo-frame hidden aspect-square rounded-full border-4 border-white shadow-[0_18px_40px_rgba(68,46,19,0.16)] sm:block">
                    <Image
                      src="/images/chinese-catering-feast.webp"
                      alt="Chinese catering feast with fried rice, chow mein and dumplings"
                      fill
                      unoptimized
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-4 flex items-center gap-4 rounded-[0.875rem] border border-[#DBD4C2] bg-white px-5 py-4 shadow-[0_20px_45px_rgba(68,46,19,0.16)] sm:left-8">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#442E13] text-[#F3AE58]">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#DE6F6F]">
                    Thoughtfully arranged
                  </p>
                  <p className="mt-1 font-serif text-base uppercase tracking-[0.03em] text-[#442E13]">
                    Menus, pricing & bookings in one place
                  </p>
                </div>
              </div>
            </div>

            <div className="anika-reveal-right min-w-0">
              <p className="section-kicker">Who we are</p>
              <h2 id="intro-title" className="section-title mt-5">
                Professional catering for <em className="font-serif italic normal-case text-[#DE6F6F]">every celebration.</em>
              </h2>
              <p className="mt-6 text-base leading-8 text-[#675A4A]">
                CaterPro brings menus, transparent pricing and dependable catering teams together in
                one clear marketplace, so every gathering feels effortless from the first idea to
                the final course.
              </p>
              <p className="mt-4 text-sm leading-8 text-[#675A4A]/90">
                From intimate family dinners to grand wedding receptions, explore fixed-price
                packages with detailed menus, clear minimum guest counts and booking timelines that
                stay easy to follow.
              </p>

              <div className="anika-stagger mt-9 grid gap-4 sm:grid-cols-3">
                <div className="anika-reveal">
                  <AnimatedStat value={3} label="Signature cuisines" detail="Bangladeshi, Indian & Chinese" />
                </div>
                <div className="anika-reveal">
                  <AnimatedStat value={3} label="Role workspaces" detail="Customer, Manager & Admin" />
                </div>
                <div className="anika-reveal">
                  <AnimatedStat value={100} suffix="%" label="Verified payments" detail="Backend-verified totals" />
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/about" className="btn-primary w-fit">
                  Learn about CaterPro
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/packages"
                  className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#442E13] underline decoration-[#F3AE58] decoration-2 underline-offset-8 transition-colors hover:text-[#DE6F6F]"
                >
                  Browse live menus
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="catering-services" className="relative scroll-mt-24 overflow-hidden border-b border-[#DBD4C2] bg-white py-20 sm:py-24 lg:py-28" aria-labelledby="services-title">
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="anika-decor-float anika-float-slow pointer-events-none absolute right-[5%] top-16 hidden h-32 w-32 rounded-full border border-[#F3AE58]/35 lg:block" aria-hidden="true" />
        <div className="anika-decor-float anika-float-fast pointer-events-none absolute left-[4%] top-[42%] hidden h-3.5 w-3.5 rounded-full bg-[#DE6F6F] lg:block" aria-hidden="true" />
        <div className="anika-decor-float anika-float-delayed pointer-events-none absolute bottom-20 right-[8%] hidden h-2.5 w-2.5 rounded-full bg-[#F3AE58] lg:block" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="grid gap-8 border-b border-[#DBD4C2] pb-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-16">
            <div className="anika-reveal-left">
              <p className="section-kicker">Our Services</p>
              <h2 id="services-title" className="section-title mt-5">
                Curated catering for <em className="font-serif italic normal-case text-[#DE6F6F]">every occasion.</em>
              </h2>
            </div>
            <div className="anika-reveal-right flex flex-col items-start gap-5 lg:items-end">
              <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:text-right">
                Every CaterPro service is built around clear menus, fixed per-person pricing and
                dependable booking communication—whether you are planning a wedding, a corporate
                lunch or a generous family buffet.
              </p>
              <Link href="/packages" className="btn-secondary w-fit">
                Explore all packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="anika-stagger mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((service) => (
              <article
                key={service.title}
                className="anika-card anika-reveal group flex h-full flex-col overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-[#F8F1E5] shadow-[0_18px_45px_rgba(68,46,19,0.08)]"
              >
                <div className="anika-clip-reveal relative aspect-[4/3] overflow-hidden bg-[#442E13]">
                  <Image
                    src={service.image}
                    alt={service.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="anika-card-image object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2b1c0b]/70 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#F2EADA]/40 bg-[#442E13]/80 font-serif text-lg text-[#F3AE58] backdrop-blur-sm">
                    {service.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                    Catering service
                  </p>
                  <h3 className="mt-3 font-serif text-2xl font-normal uppercase leading-[1.08] tracking-[0.02em] text-[#442E13]">
                    {service.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-7 text-[#675A4A]">
                    {service.description}
                  </p>
                  <Link
                    href="/packages"
                    className="mt-6 inline-flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#442E13] transition-colors hover:text-[#DE6F6F]"
                  >
                    View packages
                    <ArrowRightIcon className="anika-link-arrow h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="featured-packages"
        className="relative overflow-hidden border-y border-[#DBD4C2] bg-[#F2EADA]"
        aria-labelledby="featured-title"
      >
        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="anika-decor-float anika-float-slow pointer-events-none absolute -left-10 bottom-28 hidden h-28 w-28 overflow-hidden rounded-full border-4 border-[#F2EADA] shadow-[0_18px_45px_rgba(68,46,19,0.16)] xl:block" aria-hidden="true">
          <Image
            src="/images/chinese-catering-feast.webp"
            alt=""
            fill
            unoptimized
            sizes="112px"
            className="object-cover"
          />
        </div>
        <div className="anika-decor-float anika-float-delayed pointer-events-none absolute -right-7 top-1/3 hidden h-24 w-24 overflow-hidden rounded-full border-4 border-[#F2EADA] shadow-[0_18px_40px_rgba(68,46,19,0.14)] xl:block" aria-hidden="true">
          <Image
            src="/images/indian-catering-feast.webp"
            alt=""
            fill
            unoptimized
            sizes="96px"
            className="object-cover"
          />
        </div>
        <div className="container-shell relative py-20 sm:py-24 lg:py-28">
          <div className="anika-reveal grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-14">
            <div>
              <p className="section-kicker">Featured packages</p>
              <h2 id="featured-title" className="section-title mt-5">
                Menus worth <em className="font-serif italic normal-case text-[#DE6F6F]">gathering around.</em>
              </h2>
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:text-right">
                Discover live catering packages with fixed per-person pricing and guest minimums
                presented upfront. Every listing comes directly from the live CaterPro catalog.
              </p>
              <Link href="/packages" className="btn-secondary w-fit shrink-0">
                View all packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <Suspense fallback={<div className="mt-14"><CatalogCardGridSkeleton /></div>}>
            <FeaturedPackages />
          </Suspense>

          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-6 text-[#675A4A]">
            Prices are fixed per person in BDT. Final booking totals are
            calculated by the backend from the package price at booking time.
          </p>
        </div>
      </section>

      <section
        id="catering-menu-showcase"
        className="relative overflow-hidden border-b border-[#DBD4C2] bg-white py-20 text-[#442E13] sm:py-24 lg:py-28"
        aria-labelledby="showcase-title"
      >
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="anika-reveal grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-14">
            <div>
              <p className="section-kicker">Food &amp; Menu Showcase</p>
              <h2 id="showcase-title" className="section-title mt-5">
                Three cuisines. <em className="font-serif italic normal-case text-[#DE6F6F]">One table.</em>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:justify-self-end">
              Explore the authentic flavours and signature dishes that inspire CaterPro menus.
              This is a visual cuisine collection for inspiration only—not live packages or
              guaranteed menus.
            </p>
          </div>

          <div className="anika-stagger mt-14 grid gap-7 lg:grid-cols-3">
            {CUISINES.map((cuisine) => (
              <article
                key={cuisine.name}
                className="anika-card anika-reveal group flex h-full flex-col overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-[#F2EADA]"
              >
                <div className="relative aspect-[5/4] overflow-hidden">
                  <Image
                    src={cuisine.image}
                    alt={cuisine.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="anika-card-image object-cover"
                  />
                  <span className="absolute left-5 top-5 rounded-full border border-white/50 bg-[#442E13]/85 px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#F3AE58] backdrop-blur-sm">
                    {cuisine.name}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-[clamp(1.8rem,2.5vw,2.25rem)] font-normal uppercase leading-none tracking-[0.02em] text-[#442E13]">
                      {cuisine.name}
                    </h3>
                    <span className="mt-1 h-px w-12 bg-[#F3AE58]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[#675A4A]">{cuisine.subtitle}</p>
                  <ul className="mt-5 grid flex-1 grid-cols-1 gap-x-4 gap-y-2.5 border-t border-[#DBD4C2] pt-5 text-sm text-[#675A4A] sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {cuisine.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#DE6F6F]" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-[#DBD4C2] pt-8 text-center sm:flex-row sm:text-left">
            <p className="max-w-3xl text-xs leading-6 text-[#675A4A]">
              Cuisine inspiration only. These are visual food collections, not available packages
              or guaranteed menus. Live packages, current menus, and pricing are published by
              Catering Managers on the Packages page.
            </p>
            <Link href="/packages" className="btn-primary w-fit shrink-0">
              Explore live packages
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-[#DBD4C2] bg-[#F2EADA] py-20 sm:py-24 lg:py-28" aria-labelledby="gallery-title">
        <div className="container-shell">
          <div className="anika-reveal grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-end lg:gap-14">
            <div>
              <p className="section-kicker">Event Catering Collections</p>
              <h2 id="gallery-title" className="section-title mt-5">
                Designed around <em className="font-serif italic normal-case text-[#DE6F6F]">the moment.</em>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:justify-self-end">
              Visual inspiration for weddings, corporate gatherings, birthdays, family feasts and
              special celebrations. Explore the collection and imagine your own table.
            </p>
          </div>

          <div className="anika-stagger mt-14 grid gap-4 sm:grid-cols-2 lg:auto-rows-[210px] lg:grid-cols-12">
            {EVENT_COLLECTIONS.map((collection, index) => {
              const spanClass =
                index === 0
                  ? "lg:col-span-7 lg:row-span-2"
                  : index === 1
                    ? "lg:col-span-5"
                    : index === 2
                      ? "lg:col-span-5"
                      : index === 3
                        ? "lg:col-span-5 lg:row-span-1"
                        : "lg:col-span-7";
              return (
                <article
                  key={collection.title}
                  className={`anika-gallery-item anika-reveal group relative min-h-[240px] overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-[#442E13] shadow-[0_18px_45px_rgba(68,46,19,0.12)] sm:min-h-[280px] lg:min-h-0 ${spanClass}`}
                >
                  <Image
                    src={collection.image}
                    alt={collection.alt}
                    fill
                    loading={collection.image === "/images/bangladeshi-wedding-buffet.webp" ? "eager" : undefined}
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
                    className="anika-card-image object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2b1c0b]/90 via-[#442E13]/10 to-transparent transition-colors duration-300 group-hover:from-[#442E13]/95" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <span className="font-serif text-2xl font-normal text-[#F3AE58]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-1 font-serif text-[1.3rem] font-normal uppercase leading-[1.12] tracking-[0.02em] text-[#F2EADA] sm:text-[1.55rem]">
                        {collection.title}
                      </h3>
                    </div>
                    <span className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F2EADA]/35 text-[#F2EADA] transition-all duration-300 group-hover:border-[#F3AE58] group-hover:bg-[#F3AE58] group-hover:text-[#442E13]" aria-hidden="true">
                      <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-[#DBD4C2] bg-white py-20 text-[#442E13] sm:py-24 lg:py-28" aria-labelledby="categories-title">
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative">
          <div className="anika-reveal grid gap-8 border-b border-[#DBD4C2] pb-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="section-kicker">Event categories</p>
              <h2 id="categories-title" className="section-title mt-5 max-w-xl">
                Find the right setting for your event.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:justify-self-end">
              Browse the live category collection, then continue to the packages associated with
              your selection.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-12 grid gap-4 overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-[#F2EADA] sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="h-48 animate-pulse bg-[#DBD4C2]/60" />
                ))}
              </div>
            }
          >
            <EventCategories />
          </Suspense>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#442E13] py-20 text-[#F2EADA] sm:py-24 lg:py-28" aria-labelledby="why-title">
        <div className="pointer-events-none absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-[#DE6F6F]/12 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-8 h-72 w-72 rounded-full bg-[#F3AE58]/12 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative grid min-w-0 gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
          <div className="anika-reveal-right min-w-0">
            <p className="section-kicker public-eyebrow-light">Why choose CaterPro</p>
            <h2 id="why-title" className="section-title mt-5 text-[#F2EADA]">
              Thoughtful planning begins with <em className="font-serif italic normal-case text-[#F3AE58]">clear details.</em>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-8 text-[#F2EADA]/68">
              Every booking, menu and payment detail is designed to keep hosts informed and
              confident from first enquiry to the final course.
            </p>
            <div className="mt-9 divide-y divide-[#DBD4C2]/15 border-y border-[#DBD4C2]/15">
              {REASONS.map((reason, index) => (
                <article key={reason.title} className="group grid gap-3 py-5 sm:grid-cols-[2.6rem_1fr] sm:gap-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F3AE58]/50 bg-white/5 font-serif text-lg text-[#F3AE58] transition-colors group-hover:bg-[#F3AE58] group-hover:text-[#442E13]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-serif text-[1.45rem] font-normal uppercase leading-tight tracking-[0.02em] text-[#F2EADA]">
                      {reason.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#F2EADA]/62">{reason.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="anika-reveal-left relative mx-auto w-full max-w-2xl pb-12 lg:pb-16">
            <div className="anika-photo-frame aspect-[4/5] max-w-[82%] border-[#DBD4C2]/30 shadow-[0_28px_70px_rgba(0,0,0,0.24)]">
              <Image
                src="/images/event-family-gathering.webp"
                alt="Bangladeshi family gathering feast with kacchi biryani, roast chicken and traditional curries"
                fill
                unoptimized
                sizes="(max-width: 1024px) 80vw, 38vw"
                className="anika-card-image object-cover"
              />
            </div>
            <div className="anika-clip-reveal anika-photo-frame absolute -bottom-2 -right-2 aspect-[4/3] w-[48%] border-4 border-[#442E13] shadow-[0_24px_55px_rgba(0,0,0,0.3)] sm:-right-4 lg:-right-8">
              <Image
                src="/images/bangladeshi-wedding-feast.webp"
                alt="Traditional Bangladeshi wedding feast with kacchi biryani and roast"
                fill
                unoptimized
                sizes="(max-width: 1024px) 38vw, 20vw"
                className="anika-card-image object-cover"
              />
            </div>
            <div className="anika-decor-float anika-float-slow absolute -left-3 top-8 hidden h-24 w-24 flex-col items-center justify-center rounded-full border border-[#F3AE58]/60 bg-[#2d1d0b]/90 shadow-xl backdrop-blur-sm sm:flex">
              <span className="font-serif text-3xl leading-none text-[#F3AE58]">3</span>
              <span className="mt-1 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-[#F2EADA]/75">
                Cuisines
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-[#DBD4C2] bg-white py-20 sm:py-24" aria-labelledby="process-title">
        <div className="container-shell">
          <div className="anika-reveal grid gap-8 border-b border-[#DBD4C2] pb-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">From discovery to service</p>
              <h2 id="process-title" className="section-title mt-5">
                Three clear steps. <em className="font-serif italic normal-case text-[#DE6F6F]">One place.</em>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:justify-self-end">
              A calm, transparent path from choosing a menu to following your event—supported by
              clear package details and role-based workspaces.
            </p>
          </div>
          <div className="anika-stagger mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => (
              <article
                key={step.title}
                className="anika-card anika-reveal anika-step-card surface-card group relative overflow-hidden p-7 sm:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-serif text-5xl font-normal text-[#F3AE58]">
                    0{index + 1}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DBD4C2] text-[#442E13] transition-colors group-hover:border-[#F3AE58] group-hover:bg-[#F3AE58]">
                    <ArrowRightIcon className="anika-link-arrow h-4 w-4" />
                  </span>
                </div>
                <span className="mt-5 block h-px w-full bg-[#DBD4C2]" aria-hidden="true" />
                <h3 className="mt-6 font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#675A4A]">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="testimonials"
        className="relative overflow-hidden border-b border-[#DBD4C2] bg-[#F2EADA] py-20 sm:py-24"
        aria-labelledby="testimonials-title"
      >
        <div className="container-shell">
          <div className="anika-reveal max-w-3xl">
            <p className="section-kicker">Customer voices</p>
            <h2 id="testimonials-title" className="section-title mt-5">
              Published <em className="font-serif italic normal-case text-[#DE6F6F]">testimonials.</em>
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-[#675A4A]">
              Only reviews explicitly published by a CaterPro Admin appear here. Attribution is
              always anonymous as CaterPro Customer; private customer information and package
              links are never shown.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="mt-12">
                <CatalogCardGridSkeleton count={3} />
              </div>
            }
          >
            <HomeTestimonials />
          </Suspense>
        </div>
      </section>

      <section
        id="begin-planning"
        className="relative overflow-hidden bg-[#F2EADA] py-20 sm:py-24"
        aria-labelledby="cta-title"
      >
        <div className="container-shell">
          <div className="planning-card anika-reveal relative isolate overflow-hidden rounded-[1.15rem] bg-[#442E13] text-[#F2EADA] shadow-[0_34px_85px_rgba(68,46,19,0.28)]">
            <div className="planning-mesh pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="planning-glow planning-glow-amber pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full blur-3xl" aria-hidden="true" />
            <div className="planning-glow planning-glow-coral pointer-events-none absolute -bottom-28 right-1/4 h-72 w-72 rounded-full blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3AE58]/75 to-transparent" aria-hidden="true" />
            <div className="planning-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2" aria-hidden="true" />

            <div className="relative grid gap-10 px-6 py-11 sm:px-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-10 lg:px-14 lg:py-16 xl:px-16">
              <div className="min-w-0">
                <p className="section-kicker public-eyebrow-light">Begin planning</p>
                <h2 id="cta-title" className="planning-title section-title mt-5 max-w-3xl text-[#F2EADA]">
                  Bring your next <em className="font-serif italic normal-case text-[#F3AE58]">gathering</em> into focus.
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-8 text-[#F2EADA]/72">
                  Browse the live collection, compare what each package includes, and submit your
                  event details when you are ready.
                </p>
                <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row">
                  <Link
                    href="/packages"
                    className="planning-cta-btn inline-flex min-h-[3.125rem] w-fit items-center justify-center gap-2 rounded-full bg-[#F3AE58] px-6 py-3 text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#442E13] shadow-[0_14px_34px_rgba(243,174,88,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F2EADA] hover:shadow-[0_18px_40px_rgba(243,174,88,0.35)]"
                  >
                    <span className="relative z-10">Explore packages</span>
                    <ArrowRightIcon className="anika-link-arrow relative z-10 h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex min-h-[3.125rem] w-fit items-center justify-center gap-2 rounded-full border border-[#F2EADA]/30 bg-white/[0.04] px-6 py-3 text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#F2EADA] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F3AE58] hover:bg-[#F3AE58]/10 hover:text-[#F3AE58]"
                  >
                    Contact CaterPro
                  </Link>
                </div>
              </div>

              <div
                className="planning-visual relative mx-auto h-[15rem] w-[15rem] sm:h-[17rem] sm:w-[17rem] lg:h-[18.5rem] lg:w-[18.5rem]"
                aria-hidden="true"
              >
                <div className="planning-orbit planning-orbit-outer" />
                <div className="planning-orbit planning-orbit-mid" />
                <div className="planning-glow-ring" />
                <div className="planning-medallion">
                  <Image
                    src="/images/indian-catering-feast.webp"
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 190px, 240px"
                    className="object-cover"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#2D1D0B]/65 via-transparent to-[#F3AE58]/15" />
                </div>
                <span className="planning-dot planning-dot-amber" />
                <span className="planning-dot planning-dot-coral" />
                <span className="planning-dot planning-dot-sand" />
                <div className="planning-chip planning-chip-top">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F3AE58] shadow-[0_0_10px_rgba(243,174,88,0.85)]" />
                  Fixed-price menus
                </div>
                <div className="planning-chip planning-chip-bottom">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7FA35B] shadow-[0_0_10px_rgba(127,163,91,0.8)]" />
                  Clear booking progress
                </div>
              </div>
            </div>
          </div>

          <div
            className="planning-partner anika-reveal surface-card relative mt-7 overflow-hidden p-7 sm:p-9 lg:p-10"
            aria-labelledby="partner-cta-title"
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#F3AE58] via-[#DE6F6F] to-transparent"
              aria-hidden="true"
            />
            <div
              className="planning-partner-glow pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full"
              aria-hidden="true"
            />
            <div
              className="planning-partner-ring pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full border border-[#F3AE58]/30"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full border border-[#DE6F6F]/15"
              aria-hidden="true"
            />

            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 max-w-3xl">
                <p className="section-kicker">For catering businesses</p>
                <h2
                  id="partner-cta-title"
                  className="mt-3 font-serif text-2xl font-normal uppercase tracking-[0.02em] text-[#442E13] text-balance sm:text-3xl"
                >
                  Become a Catering Partner.
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#675A4A]">
                  Create a CaterPro account and submit a Manager access request from your customer
                  profile. Catering Manager workspace access is granted only after Admin review and
                  approval.
                </p>
                <ol
                  className="mt-6 flex flex-wrap items-center gap-2.5"
                  aria-label="Catering partner onboarding steps"
                >
                  {["Create account", "Request manager access", "Admin approval"].map((step, index) => (
                    <li
                      key={step}
                      className="planning-step flex items-center gap-2 rounded-full border border-[#DBD4C2] bg-[#F8F1E5] px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-[#675A4A]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#442E13] text-[0.56rem] font-bold text-[#F3AE58]">
                        0{index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <Link
                href="/register?next=%2Fdashboard%2Fcustomer%2Fprofile"
                className="planning-cta-btn btn-primary w-fit shrink-0"
              >
                <span className="relative z-10">Become a Catering Partner</span>
                <ArrowRightIcon className="anika-link-arrow relative z-10 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

async function HomeTestimonials() {
  const result = await getTestimonials({ limit: "6" });
  const state = resolveTestimonialSectionState(result);

  if (state.status === "loading") {
    return (
      <div className="mt-12">
        <CatalogCardGridSkeleton count={3} />
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="mt-12">
        <CatalogMessage
          title="Testimonials are temporarily unavailable"
          description={state.message}
        />
      </div>
    );
  }

  if (state.status === "empty") {
    return (
      <div className="mt-12">
        <CatalogMessage
          title="No published testimonials yet"
          description="Customer testimonials will appear here once an Admin explicitly publishes a review."
        />
      </div>
    );
  }

  return (
    <div className="anika-stagger mt-12 grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {state.items.map((item, index) => (
        <article
          key={getTestimonialCardKey(item, index)}
          className="anika-card anika-reveal surface-card flex min-w-0 flex-col p-6 sm:p-7"
        >
          <div
            className="flex items-center gap-1 text-lg leading-none"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                aria-hidden="true"
                className={star <= item.rating ? "text-[#DE6F6F]" : "text-[#DBD4C2]"}
              >
                ★
              </span>
            ))}
          </div>
          {item.text ? (
            <blockquote className="mt-5 flex-1 whitespace-pre-wrap break-words text-sm leading-7 text-[#442E13]">
              “{item.text}”
            </blockquote>
          ) : (
            <p className="mt-5 flex-1 text-sm leading-7 text-[#675A4A]">
              Rated {item.rating} out of 5 by a CaterPro Customer.
            </p>
          )}
          <footer className="mt-6 border-t border-[#DBD4C2] pt-4">
            <p className="font-serif text-lg uppercase tracking-[0.04em] text-[#442E13]">
              {item.attribution}
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.1em] text-[#675A4A]">
              Published {item.publishedAt.slice(0, 10)}
            </p>
          </footer>
        </article>
      ))}
    </div>
  );
}

async function FeaturedPackages() {
  const featuredResult = await getFeaturedPackages({ limit: "3" });

  if (!featuredResult.ok) {
    return (
      <div className="mt-14">
        <CatalogMessage
          title="Featured packages are temporarily unavailable"
          description={featuredResult.message}
        />
      </div>
    );
  }

  if (featuredResult.data.length === 0) {
    return (
      <div className="mt-14">
        <CatalogMessage
          title="No featured packages yet"
          description="Featured packages will appear here once an Admin marks packages as featured."
          action={{ label: "Browse all packages", href: "/packages" }}
        />
      </div>
    );
  }

  const packages = featuredResult.data;
  const gridClass =
    packages.length === 1
      ? "anika-stagger mx-auto mt-14 grid max-w-md min-w-0 gap-7"
      : packages.length === 2
        ? "anika-stagger mx-auto mt-14 grid max-w-4xl min-w-0 gap-7 md:grid-cols-2"
        : "anika-stagger mt-14 grid min-w-0 gap-7 md:grid-cols-2 xl:grid-cols-3";

  return (
    <>
      <div className={gridClass}>
        {packages.map((pkg) => (
          <div key={pkg.id} className="anika-reveal">
            <PublicPackageCard pkg={pkg} />
          </div>
        ))}
      </div>
      {packages.length < 3 ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="max-w-xl text-xs leading-6 text-[#675A4A]">
            Showing {packages.length} live featured{" "}
            {packages.length === 1 ? "package" : "packages"} currently published by catering
            managers. Browse the full catalog for more available menus and pricing.
          </p>
          <Link href="/packages" className="btn-secondary w-fit">
            Browse all packages
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </>
  );
}

async function EventCategories() {
  const categoriesResult = await getCategories({ limit: "6" });

  if (!categoriesResult.ok) {
    return (
      <div className="anika-reveal mt-12 rounded-[0.875rem] border border-[#DBD4C2] bg-[#F2EADA] p-7" role="status">
        <h3 className="font-serif text-2xl uppercase text-[#442E13]">Categories are temporarily unavailable</h3>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#675A4A]">{categoriesResult.message}</p>
        <Link href="/packages" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#DE6F6F] hover:underline">
          Browse all packages
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (categoriesResult.data.length === 0) {
    return (
      <div className="anika-reveal mt-12 rounded-[0.875rem] border border-[#DBD4C2] bg-[#F2EADA] p-7" role="status">
        <h3 className="font-serif text-2xl uppercase text-[#442E13]">No categories have been published yet</h3>
        <p className="mt-3 text-sm leading-7 text-[#675A4A]">
          You can still explore the complete live package collection.
        </p>
        <Link href="/packages" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#DE6F6F] hover:underline">
          Browse all packages
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="anika-stagger mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categoriesResult.data.map((category, index) => (
        <Link
          key={category.id}
          href={`/packages?categoryId=${encodeURIComponent(category.id)}`}
          className="anika-reveal anika-card group flex min-h-48 min-w-0 flex-col justify-between rounded-[0.875rem] border border-[#DBD4C2] bg-[#F2EADA] p-6 text-[#442E13] transition-colors hover:border-[#442E13] hover:bg-[#442E13] hover:text-[#F2EADA] sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="font-serif text-3xl text-[#F3AE58]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#442E13]/20 text-[#442E13] transition-colors group-hover:border-[#F3AE58]/50 group-hover:bg-[#F3AE58] group-hover:text-[#442E13]">
              <ArrowRightIcon className="anika-link-arrow h-4 w-4" />
            </span>
          </div>
          <div>
            <h3 className="break-words font-serif text-2xl font-normal uppercase tracking-[0.02em]">
              {category.name}
            </h3>
            {category.description ? (
              <p className="mt-2 line-clamp-2 text-sm leading-6 opacity-70">{category.description}</p>
            ) : (
              <p className="mt-2 text-sm leading-6 opacity-70">
                Browse packages in this event category.
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
