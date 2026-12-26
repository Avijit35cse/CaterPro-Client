import Link from "next/link";

type BrandMarkProps = {
  inverse?: boolean;
  compact?: boolean;
};

export function BrandMark({ inverse = false, compact = false }: BrandMarkProps) {
  return (
    <Link
      href="/"
      className="group inline-flex min-w-0 shrink-0 items-center gap-3"
      aria-label="CaterPro home"
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-[0.18em] ${
          inverse
            ? "border border-gold/50 bg-white/5 text-gold"
            : "bg-brand text-white shadow-[0_8px_18px_rgba(31,90,67,0.18)]"
        }`}
        aria-hidden="true"
      >
        CP
      </span>
      <span
        className={`min-w-0 leading-none ${
          compact ? "hidden min-[360px]:block" : "block"
        }`}
      >
        <span
          className={`block font-serif text-[1.45rem] tracking-[-0.02em] ${
            inverse ? "text-ivory" : "text-ink"
          }`}
        >
          CaterPro
        </span>
        {!compact && (
          <span
            className={`mt-1 block text-[0.68rem] font-semibold uppercase tracking-[0.22em] ${
              inverse ? "text-white/60" : "text-ink-muted"
            }`}
          >
            Catering Marketplace
          </span>
        )}
      </span>
    </Link>
  );
}
