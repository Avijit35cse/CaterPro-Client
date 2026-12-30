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
    <main id="main-content" className="auth-page grid min-w-0 lg:grid-cols-[1.02fr_0.98fr]">
      <section
        className="auth-visual relative min-h-[23rem] overflow-hidden sm:min-h-[29rem] lg:min-h-[46rem]"
        aria-labelledby="auth-page-title"
      >
        <Image
          src="/images/bangladeshi-wedding-feast.webp"
          alt="A warmly lit table of shared celebratory dishes"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <div className="auth-visual-overlay absolute inset-0" aria-hidden="true" />
        <div className="auth-visual-glow pointer-events-none absolute" aria-hidden="true" />
        <svg
          className="auth-visual-leaf pointer-events-none absolute"
          viewBox="0 0 130 86"
          fill="none"
          aria-hidden="true"
        >
          <path d="M8 68C20 25 61 8 122 10C108 57 66 80 8 68Z" fill="currentColor" />
          <path
            d="M14 64C43 49 76 30 116 14"
            stroke="#F2EADA"
            strokeOpacity="0.55"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 flex min-h-[23rem] flex-col justify-between gap-8 p-6 sm:min-h-[29rem] sm:p-10 lg:min-h-[46rem] lg:p-14">
          <div className="flex items-center justify-between gap-4">
            <span className="auth-seal">
              <span className="auth-seal-dot" aria-hidden="true" />
              CaterPro Table
            </span>
          </div>

          <div className="max-w-xl">
            <p className="auth-kicker">{kicker}</p>
            <h1
              id="auth-page-title"
              className="mt-5 max-w-xl font-serif text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#F2EADA] text-balance"
            >
              {title}
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#F2EADA]/78 sm:text-base sm:leading-8">
              {lead}
            </p>
            <div className="auth-visual-rule mt-8" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section
        className="auth-form-panel flex min-w-0 items-center px-4 py-10 sm:px-8 sm:py-14 lg:px-14 xl:px-20"
        aria-label="Account form"
      >
        <div className="auth-form-wrap relative z-10 mx-auto w-full max-w-lg min-w-0">{children}</div>
      </section>
    </main>
  );
}
