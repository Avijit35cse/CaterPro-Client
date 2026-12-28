import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AnimatedStat } from "@/components/ui/animated-stat";
import { ArrowRightIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about the CaterPro catering marketplace.",
};

const PRINCIPLES = [
  {
    title: "Fixed-price packages",
    body: "Packages are built around a clear price per person and a minimum guest requirement. There is no negotiation, quotation, advance payment, or partial payment workflow.",
  },
  {
    title: "Separate booking and service states",
    body: "A booking request has its own status (Pending, Confirmed, Rejected, Cancelled) while event delivery is tracked separately through preparation, in-progress, and completed states.",
  },
  {
    title: "Payment after completed service",
    body: "Customer payment becomes available only after event progress reaches Completed. Payment amounts are calculated and verified securely from the booking-time price snapshot.",
  },
  {
    title: "Role-based access",
    body: "New accounts receive the Customer role by default. Catering Manager access requires an admin-controlled approval process, and Admin actions remain restricted to authorized administrators.",
  },
];

export default function AboutPage() {
  return (
    <main id="main-content" className="bg-[#F2EADA]">
      <PageHeader
        kicker="About CaterPro"
        title="A clearer marketplace for catering."
        lead="CaterPro is designed to connect customers with catering businesses through structured packages, transparent booking details, and role-based management tools."
      />

      <section className="relative overflow-hidden bg-[#F2EADA] py-16 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
        <div className="container-shell relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div className="anika-reveal-left max-w-3xl">
            <p className="section-kicker">What CaterPro is</p>
            <h2 className="section-title mt-5">
              Built around <em className="font-serif italic normal-case text-[#DE6F6F]">clear, trackable steps.</em>
            </h2>
            <p className="section-lead mt-5">
              The platform brings package discovery, booking requests, event
              progress tracking, and post-service payment into one place for
              customers, catering managers, and administrators. Customers can
              compare packages, follow their event details, and pay after service
              completion, while managers and administrators manage their
              responsibilities through role-based workspaces.
            </p>
            <div className="anika-stagger mt-9 grid gap-4 sm:grid-cols-3">
              <div className="anika-reveal">
                <AnimatedStat value={3} label="Signature cuisines" detail="Bangladeshi, Indian & Chinese" />
              </div>
              <div className="anika-reveal">
                <AnimatedStat value={100} suffix="%" label="Verified payments" detail="Backend-verified totals" />
              </div>
              <div className="anika-reveal">
                <AnimatedStat value={3} label="Role workspaces" detail="Customer, Manager & Admin" />
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/packages" className="btn-primary w-fit">
                Explore packages
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-secondary w-fit">
                Contact CaterPro
              </Link>
            </div>
          </div>

          <div className="anika-reveal-right relative mx-auto w-full max-w-xl pb-14">
            <div className="anika-clip-reveal anika-photo-frame aspect-[4/5] max-w-[84%] shadow-[0_28px_65px_rgba(68,46,19,0.18)]">
              <Image
                src="/images/bangladeshi-wedding-feast.webp"
                alt="Traditional Bangladeshi wedding feast served for a celebration"
                fill
                unoptimized
                sizes="(max-width: 1024px) 84vw, 40vw"
                className="anika-parallax object-cover"
              />
            </div>
            <div className="anika-decor-float anika-float-slow anika-photo-frame absolute -bottom-1 -left-2 hidden aspect-square w-36 overflow-hidden rounded-full border-4 border-[#F2EADA] shadow-[0_20px_45px_rgba(68,46,19,0.22)] sm:block lg:w-44">
              <Image
                src="/images/chinese-catering-feast.webp"
                alt="Chinese catering feast with fried rice, chow mein and dumplings"
                fill
                unoptimized
                sizes="176px"
                className="anika-parallax-alt object-cover"
              />
            </div>
            <div className="anika-decor-float anika-float-delayed absolute -right-1 bottom-0 w-44 overflow-hidden rounded-[0.875rem] border-4 border-[#F2EADA] bg-[#442E13] shadow-[0_20px_45px_rgba(68,46,19,0.22)] sm:right-0">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/images/indian-catering-feast.webp"
                  alt="Indian catering spread with biryani and curries"
                  fill
                  unoptimized
                  sizes="200px"
                  className="anika-parallax-alt object-cover"
                />
              </div>
              <p className="px-4 py-3 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#F3AE58]">
                Authentic menus, clearly presented
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#DBD4C2] bg-white py-16 sm:py-20 lg:py-24">
        <div className="container-shell">
          <div className="anika-reveal grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="section-kicker">Our principles</p>
              <h2 className="section-title mt-5">
                Designed for confidence <em className="font-serif italic normal-case text-[#DE6F6F]">at every step.</em>
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-8 text-[#675A4A] lg:justify-self-end">
              Four practical commitments shape how packages, bookings, service progress and
              payments work together across CaterPro.
            </p>
          </div>
          <div className="anika-stagger mt-12 grid gap-6 md:grid-cols-2">
            {PRINCIPLES.map((principle, index) => (
              <article
                key={principle.title}
                className={`anika-card anika-reveal group relative overflow-hidden rounded-[0.875rem] border p-7 sm:p-8 ${
                  index === 0
                    ? "border-[#F3AE58]/30 bg-[#442E13] text-[#F2EADA]"
                    : "border-[#DBD4C2] bg-[#F2EADA] text-[#442E13]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-serif text-xl ${
                      index === 0
                        ? "bg-[#F3AE58] text-[#442E13]"
                        : "border border-[#F3AE58]/60 bg-white text-[#442E13]"
                    }`}
                  >
                    0{index + 1}
                  </span>
                  <span
                    className={`h-px flex-1 ${index === 0 ? "bg-[#DBD4C2]/20" : "bg-[#DBD4C2]"}`}
                    aria-hidden="true"
                  />
                </div>
                <h3
                  className={`mt-5 font-serif text-2xl font-normal uppercase tracking-[0.02em] ${
                    index === 0 ? "text-[#F2EADA]" : "text-[#442E13]"
                  }`}
                >
                  {principle.title}
                </h3>
                <p
                  className={`mt-3 text-sm leading-8 ${
                    index === 0 ? "text-[#F2EADA]/68" : "text-[#675A4A]"
                  }`}
                >
                  {principle.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F2EADA] py-16 sm:py-20">
        <div className="container-shell">
          <div className="anika-reveal relative overflow-hidden rounded-[0.875rem] bg-[#442E13] p-7 text-[#F2EADA] shadow-[0_28px_65px_rgba(68,46,19,0.22)] sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_90%_15%,rgba(243,174,88,0.24),transparent_20rem)]" aria-hidden="true" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_0.45fr]">
              <div className="max-w-2xl">
                <p className="section-kicker public-eyebrow-light">The collection</p>
                <h2 className="mt-4 font-serif text-[clamp(1.9rem,3.6vw,3rem)] font-normal uppercase leading-[1.08] tracking-[0.02em] text-[#F2EADA]">
                  Explore the package collection
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#F2EADA]/68">
                  Browse available packages and review pricing, minimum guest counts,
                  and menu details before requesting a booking.
                </p>
                <Link href="/packages" className="btn-primary mt-7 w-fit">
                  Browse packages
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
              <div className="anika-photo-frame hidden aspect-[4/3] border-[#DBD4C2]/25 lg:block">
                <Image
                  src="/images/event-anniversary-catering.webp"
                  alt="Elegant anniversary catering spread with biryani and desserts"
                  fill
                  unoptimized
                  sizes="320px"
                  className="anika-card-image object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
