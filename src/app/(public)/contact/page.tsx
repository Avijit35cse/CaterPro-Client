import type { Metadata } from "next";
import { CONTACT_INFO, CONTACT_LINKS } from "@/lib/contact-info";
import {
  ArrowRightIcon,
  FacebookIcon,
  InstagramIcon,
  LocationIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
  XSocialIcon,
} from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact CaterPro by email, phone or WhatsApp.",
};

const CHANNELS = [
  {
    label: "Email",
    value: CONTACT_INFO.email,
    href: CONTACT_LINKS.email,
    actionLabel: "Send email",
    description: "Send your event questions, package enquiries, or booking follow-ups.",
    Icon: MailIcon,
    external: false,
  },
  {
    label: "Phone",
    value: CONTACT_INFO.phone,
    href: CONTACT_LINKS.phone,
    actionLabel: "Call now",
    description: "Speak directly with the CaterPro team about your catering needs.",
    Icon: PhoneIcon,
    external: false,
  },
  {
    label: "WhatsApp",
    value: CONTACT_INFO.whatsapp,
    href: CONTACT_LINKS.whatsapp,
    actionLabel: "Message on WhatsApp",
    description: "Send a quick message for event questions and package guidance.",
    Icon: WhatsAppIcon,
    external: true,
  },
  {
    label: "Address",
    value: CONTACT_INFO.address,
    href: null,
    actionLabel: null,
    description: "CaterPro's service base in Bangladesh.",
    Icon: LocationIcon,
    external: false,
  },
] as const;

export default function ContactPage() {
  return (
    <main id="main-content" className="bg-[#F2EADA]">
      <PageHeader
        kicker="Contact"
        title="Let's plan something delicious."
        lead="Reach the CaterPro team directly by email, phone or WhatsApp for package guidance, booking questions, and event support."
      />

      <section className="container-shell relative grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="pointer-events-none absolute -right-4 top-8 hidden h-28 w-28 rounded-full border border-[#F3AE58]/40 lg:block" aria-hidden="true" />
        <div className="min-w-0">
          <div className="grid gap-4 sm:grid-cols-2">
            {CHANNELS.map(({ label, value, href, actionLabel, description, Icon, external }) => (
              <article
                key={label}
                className="surface-card flex min-w-0 flex-col p-5 transition-colors hover:border-[#F3AE58] sm:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3AE58]/20 text-[#442E13]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                  {label}
                </p>
                <p className="mt-1 break-words font-serif text-xl font-medium text-[#442E13]">
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="transition-colors hover:text-[#DE6F6F]"
                    >
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </p>
                <p className="mt-2 flex-1 text-sm leading-7 text-[#675A4A]">{description}</p>
                {href && actionLabel ? (
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#442E13] transition-colors hover:text-[#DE6F6F]"
                  >
                    {actionLabel}
                    <ArrowRightIcon className="h-4 w-4" />
                  </a>
                ) : null}
              </article>
            ))}
          </div>

          <div className="surface-card mt-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
                Social channels
              </p>
              <p className="mt-1.5 text-sm leading-7 text-[#675A4A]">
                Official social profiles are coming soon. No social links are invented or connected yet.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5" aria-hidden="true">
              {[
                { label: "Facebook", Icon: FacebookIcon },
                { label: "Instagram", Icon: InstagramIcon },
                { label: "X", Icon: XSocialIcon },
              ].map(({ label, Icon }) => (
                <span
                  key={label}
                  title={`${label} - profile coming soon`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DBD4C2] bg-[#F2EADA] text-[#442E13]"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="surface-card relative min-w-0 overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent" aria-hidden="true" />
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
            Direct contact
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#442E13]">
            We are here to help.
          </h2>
          <p className="mt-4 text-sm leading-8 text-[#675A4A]">
            For the fastest response, email, call, or message us on WhatsApp using the official
            contact details on this page. Please do not send payment credentials or passwords.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={CONTACT_LINKS.email} className="btn-primary w-fit">
              <MailIcon className="h-4 w-4" />
              Email CaterPro
            </a>
            <a
              href={CONTACT_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-fit"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp us
            </a>
          </div>

          <div className="status-note mt-7 flex gap-3" role="note">
            <MailIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#F3AE58]" />
            <p>
              <strong>Online message form is not connected yet.</strong> No message is collected
              through this page until a supported backend inbox is configured. Use email, phone,
              or WhatsApp above to reach us directly.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
