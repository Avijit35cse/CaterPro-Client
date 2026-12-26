import Image from "next/image";
import type { ReactNode } from "react";

type AuthPageShellProps = {
  kicker: string;
  title: string;
  lead: string;
  children: ReactNode;
};

export function AuthPageShell({ kicker, title, lead, children }: AuthPageShellProps) {
  return (
    <main id="main-content" className="grid min-w-0 bg-ivory lg:grid-cols-[0.92fr_1.08fr]">
      <section className="relative min-h-[25rem] overflow-hidden bg-forest sm:min-h-[30rem] lg:min-h-[44rem]" aria-labelledby="auth-page-title">
        <Image
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85"
          alt="A generously arranged table of shared dishes"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-forest/15" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-ivory sm:p-10 lg:p-14">
          <p className="section-kicker public-eyebrow-light">{kicker}</p>
          <h1 id="auth-page-title" className="mt-5 max-w-xl font-serif text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.04em] text-balance">
            {title}
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
            {lead}
          </p>
          <div className="mt-8 h-px w-20 bg-gold" aria-hidden="true" />
        </div>
      </section>

      <section className="flex min-w-0 items-center px-4 py-12 sm:px-8 sm:py-16 lg:px-14 xl:px-20" aria-label="Account form">
        <div className="mx-auto w-full max-w-lg min-w-0">{children}</div>
      </section>
    </main>
  );
}
