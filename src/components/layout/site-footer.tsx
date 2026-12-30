import Link from "next/link";
import { CONTACT_INFO, CONTACT_LINKS } from "@/lib/contact-info";
import { PUBLIC_NAV_ITEMS } from "@/lib/site-data";
import {
  FacebookIcon,
  InstagramIcon,
  LocationIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
  XSocialIcon,
} from "@/components/ui/icons";
import { BrandMark } from "./brand-mark";

const QUICK_LINKS = [
  ...PUBLIC_NAV_ITEMS,
  { label: "Log in", href: "/login" },
  { label: "Register", href: "/register" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative min-w-0 overflow-hidden bg-[#442E13] text-[#F2EADA]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3AE58] to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-8 h-72 w-72 rounded-full bg-[#F3AE58]/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-[#DE6F6F]/10 blur-3xl" aria-hidden="true" />
      <div className="container-shell relative py-16 sm:py-20">
        <div className="grid min-w-0 gap-12 sm:grid-cols-2 lg:grid-cols-[1.15fr_0.65fr_0.95fr_1.25fr] lg:gap-10">
          <div className="min-w-0">
            <BrandMark inverse />
            <p className="mt-6 max-w-sm text-sm leading-7 text-[#F2EADA]/68">
              Explore catering packages, compare clear pricing, and manage
              booking and event details in one marketplace experience.
            </p>
            <div className="mt-7 h-px w-16 bg-[#F3AE58]" aria-hidden="true" />
            <div className="mt-5 flex items-center gap-2.5" aria-label="Social channels coming soon">
              {[
                { label: "Facebook", Icon: FacebookIcon },
                { label: "Instagram", Icon: InstagramIcon },
                { label: "X", Icon: XSocialIcon },
              ].map(({ label, Icon }) => (
                <span
                  key={label}
                  title={`${label} - profile coming soon`}
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DBD4C2]/25 bg-white/[0.04] text-[#F3AE58]/85"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-[#F2EADA]/45">
              Social profiles coming soon
            </p>
          </div>

          <div>
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[#F3AE58]">
              Explore
            </h2>
            <ul className="mt-4 space-y-1">
              {QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center text-sm text-[#F2EADA]/68 transition-colors hover:text-[#F3AE58]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[#F3AE58]">
              Contact
            </h2>
            <ul className="mt-5 space-y-5 text-sm text-[#F2EADA]/68">
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#F3AE58]" />
                <span className="min-w-0">
                  <span className="block font-medium text-[#F2EADA]">Email</span>
                  <a
                    href={CONTACT_LINKS.email}
                    className="mt-1 block break-all leading-6 text-[#F2EADA]/75 transition-colors hover:text-[#F3AE58]"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#F3AE58]" />
                <span className="min-w-0">
                  <span className="block font-medium text-[#F2EADA]">Phone</span>
                  <a
                    href={CONTACT_LINKS.phone}
                    className="mt-1 block leading-6 text-[#F2EADA]/75 transition-colors hover:text-[#F3AE58]"
                  >
                    {CONTACT_INFO.phone}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#F3AE58]" />
                <span className="min-w-0">
                  <span className="block font-medium text-[#F2EADA]">WhatsApp</span>
                  <a
                    href={CONTACT_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block leading-6 text-[#F2EADA]/75 transition-colors hover:text-[#F3AE58]"
                  >
                    {CONTACT_INFO.whatsapp}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#F3AE58]" />
                <span className="min-w-0">
                  <span className="block font-medium text-[#F2EADA]">Address</span>
                  <span className="mt-1 block leading-6">{CONTACT_INFO.address}</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[#F3AE58]">
              Newsletter
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#F2EADA]/68">
              Product updates will be available when newsletter signup is active.
            </p>
            <div className="mt-5">
              <label htmlFor="footer-email" className="mb-2 block text-xs font-semibold text-[#F2EADA]/85">
                Email address
              </label>
              <div className="flex min-w-0 flex-col gap-3 xl:flex-row">
                <input
                  id="footer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="min-h-12 w-full min-w-0 rounded-full border border-[#DBD4C2]/25 bg-white/[0.07] px-4 py-2.5 text-sm text-[#F2EADA] placeholder:text-[#F2EADA]/35 disabled:cursor-not-allowed"
                  disabled
                  aria-describedby="newsletter-note"
                />
                <button
                  type="button"
                  className="min-h-12 shrink-0 rounded-full border border-[#F3AE58]/50 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#F3AE58]/75 disabled:cursor-not-allowed"
                  disabled
                >
                  Notify me
                </button>
              </div>
              <p id="newsletter-note" className="mt-3 text-xs leading-6 text-[#F2EADA]/45">
                Newsletter signup is not active yet. No email is collected.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#DBD4C2]/20 pt-7 text-xs leading-6 text-[#F2EADA]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {year} CaterPro. All rights reserved.</p>
          <p>Fixed-price catering packages. No negotiation workflow.</p>
        </div>
      </div>
    </footer>
  );
}
