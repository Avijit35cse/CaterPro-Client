"use client";

import Link from "next/link";
import { ArrowRightIcon, InfoIcon } from "@/components/ui/icons";

type AppErrorProps = {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
};

export default function AppError({ error, reset }: AppErrorProps) {
  return (
    <main
      id="main-content"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F2EADA] px-4 py-16 text-[#442E13] sm:px-6"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#F3AE58]/45"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#F3AE58]/15"
        aria-hidden="true"
      />
      <section
        role="alert"
        aria-labelledby="app-error-title"
        className="surface-card relative w-full max-w-2xl overflow-hidden p-6 sm:p-10"
      >
        <div
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent"
          aria-hidden="true"
        />
        <span
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE9D2] text-[#442E13]"
          aria-hidden="true"
        >
          <InfoIcon className="h-6 w-6" />
        </span>
        <p className="mt-5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#DE6F6F]">
          Something went wrong
        </p>
        <h1
          id="app-error-title"
          className="mt-2 font-serif text-3xl font-medium leading-tight text-[#442E13] sm:text-4xl"
        >
          We couldn&apos;t complete that request.
        </h1>
        <p className="mt-4 text-sm leading-7 text-[#675A4A] sm:text-base">
          An unexpected error stopped this page from loading. Your account and saved data are
          unchanged. Try the request again, or return to the homepage.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="button" className="btn-primary w-fit" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn-secondary w-fit">
            Return home
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {error.digest ? (
          <p className="mt-6 border-t border-[#DBD4C2] pt-4 text-xs leading-6 text-[#675A4A]">
            Support reference:{" "}
            <span className="break-all font-mono text-[#442E13]">{error.digest}</span>
          </p>
        ) : null}
      </section>
    </main>
  );
}
