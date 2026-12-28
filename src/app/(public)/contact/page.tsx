import type { Metadata } from "next";
import { InfoIcon, LocationIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact information for CaterPro.",
};

const CHANNELS = [
  {
    label: "Email",
    placeholder: "To be published.",
    Icon: MailIcon,
  },
  {
    label: "Phone",
    placeholder: "To be published.",
    Icon: PhoneIcon,
  },
  {
    label: "Location / service area",
    placeholder: "To be published.",
    Icon: LocationIcon,
  },
];

export default function ContactPage() {
  return (
    <main id="main-content" className="bg-[#F2EADA]">
      <PageHeader
        kicker="Contact"
        title="Contact details will be published here."
        lead="Official CaterPro contact channels have not been published yet. Placeholders appear below until confirmed information is available."
      />

      <section className="container-shell relative grid gap-10 overflow-hidden py-16 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="anika-decor-float anika-float-slow pointer-events-none absolute -right-4 top-8 hidden h-28 w-28 rounded-full border border-[#F3AE58]/40 lg:block" aria-hidden="true" />
        <div className="anika-decor-float anika-float-fast pointer-events-none absolute left-[46%] top-16 hidden h-3 w-3 rounded-full bg-[#DE6F6F] lg:block" aria-hidden="true" />
        <div className="anika-decor-float anika-float-delayed pointer-events-none absolute bottom-12 left-2 hidden h-2.5 w-2.5 rounded-full bg-[#F3AE58] lg:block" aria-hidden="true" />
        <div className="anika-reveal-left relative space-y-6">
          <div className="status-note flex gap-3" role="note">
            <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#DE6F6F]" />
            <p>
              <strong>No contact form is active.</strong> This page does not
              collect, transmit, or store messages, and no email or phone number
              is published yet.
            </p>
          </div>

          <div className="grid gap-4">
            {CHANNELS.map(({ label, placeholder, Icon }) => (
              <div key={label} className="anika-card surface-card flex gap-4 p-6 hover:border-[#F3AE58]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3AE58]/20 text-[#442E13]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                    {label}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#675A4A]">{placeholder}</p>
                </div>
              </div>
            ))}
            <div className="surface-card p-6">
              <h2 className="font-serif text-xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
                Social channels
              </h2>
              <p className="mt-1.5 text-sm text-[#675A4A]">
                Social links will be published once confirmed.
              </p>
            </div>
          </div>
        </div>

        <div className="anika-reveal-right anika-card relative overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-white p-7 shadow-[0_20px_50px_rgba(68,46,19,0.1)] transition-shadow duration-500 hover:border-[#F3AE58] hover:shadow-[0_28px_65px_rgba(68,46,19,0.15)] sm:p-9">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent" aria-hidden="true" />
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
            Not yet active
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal uppercase tracking-[0.02em] text-[#442E13]">
            Message form preview
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#675A4A]">
            Inactive layout preview. Fields are disabled and no submission
            action is connected.
          </p>

          <div className="mt-7 space-y-5">
            <div>
              <label htmlFor="contact-name" className="field-label">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="field-input"
                placeholder="Your name"
                disabled
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="field-label">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                className="field-input"
                placeholder="you@example.com"
                disabled
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="field-label">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                className="field-input"
                placeholder="Your message"
                disabled
              />
            </div>

            <button type="button" className="btn-primary" disabled>
              Send message
            </button>

            <p className="field-hint">
              Contact form submission is not available. No message is collected.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
