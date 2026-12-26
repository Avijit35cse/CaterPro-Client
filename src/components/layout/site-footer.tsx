import Link from "next/link";
import { PUBLIC_NAV_ITEMS } from "@/lib/site-data";
import { LocationIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { BrandMark } from "./brand-mark";

const QUICK_LINKS = [
  ...PUBLIC_NAV_ITEMS,
  { label: "Log in", href: "/login" },
  { label: "Register", href: "/register" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="min-w-0 bg-forest text-ivory">
      <div className="container-shell py-16 sm:py-20">
        <div className="grid min-w-0 gap-12 sm:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_0.95fr_1.25fr] lg:gap-9">
          <div className="min-w-0">
            <BrandMark inverse />
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
              Explore catering packages, compare clear pricing, and manage
              booking and event details in one marketplace experience.
            </p>
            <div className="mt-7 h-px w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/45">
              Social links to be published
            </p>
          </div>

          <div>
            <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold">
              Explore
            </h2>
            <ul className="mt-4 space-y-1">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-sm text-white/65 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold">
              Contact
            </h2>
            <ul className="mt-5 space-y-5 text-sm text-white/65">
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0">
                  <span className="block font-medium text-ivory">Email</span>
                  <span className="mt-1 block leading-6">Contact details will be published here.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0">
                  <span className="block font-medium text-ivory">Phone</span>
                  <span className="mt-1 block leading-6">Phone number will be published here.</span>
                </span>
              </li>
              <li className="flex gap-3">
                <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0">
                  <span className="block font-medium text-ivory">Location</span>
                  <span className="mt-1 block leading-6">Service area details will be published here.</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold">
              Newsletter
            </h2>
            <p className="mt-4 text-sm leading-7 text-white/65">
              Product updates will be available when newsletter signup is active.
            </p>
            <div className="mt-5">
              <label htmlFor="footer-email" className="mb-2 block text-xs font-semibold text-white/80">
                Email address
              </label>
              <div className="flex min-w-0 flex-col gap-3 xl:flex-row">
                <input
                  id="footer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-h-12 w-full min-w-0 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/40 disabled:cursor-not-allowed"
                  disabled
                  aria-describedby="newsletter-note"
                />
                <button
                  type="button"
                  className="min-h-12 shrink-0 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white/60 disabled:cursor-not-allowed"
                  disabled
                >
                  Notify me
                </button>
              </div>
              <p id="newsletter-note" className="mt-3 text-xs leading-6 text-white/45">
                Newsletter signup is not active yet. No email is collected.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-7 text-xs leading-6 text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {year} CaterPro. All rights reserved.</p>
          <p>Fixed-price catering packages. No negotiation workflow.</p>
        </div>
      </div>
    </footer>
  );
}
