import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  inverse?: boolean;
  priority?: boolean;
  className?: string;
};

export function BrandLogo({
  inverse = false,
  priority = false,
  className = "h-12 w-12",
}: BrandLogoProps) {
  return (
    <span
      className={`relative inline-flex aspect-square shrink-0 overflow-hidden rounded-2xl border ${className} ${
        inverse
          ? "border-[#F3AE58]/80 bg-white/10 shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
          : "border-[#F3AE58]/80 bg-[#442E13] shadow-[0_10px_24px_rgba(68,46,19,0.3)]"
      }`}
    >
      <Image
        src="/images/caterpro-logo-refined.png"
        alt="CaterPro catering logo"
        width={64}
        height={64}
        priority={priority}
        sizes="56px"
        className="h-full w-full scale-[1.5] object-cover"
      />
    </span>
  );
}

type BrandMarkProps = {
  inverse?: boolean;
  compact?: boolean;
  priority?: boolean;
};

export function BrandMark({
  inverse = false,
  compact = false,
  priority = false,
}: BrandMarkProps) {
  return (
    <Link
      href="/"
      className="group inline-flex min-w-0 shrink-0 items-center gap-3"
      aria-label="CaterPro home"
    >
      <BrandLogo
        inverse={inverse}
        priority={priority}
        className="brand-mark-logo h-12 w-12 sm:h-14 sm:w-14"
      />
      <span
        className={`brand-mark-legacy h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-[0.18em] ${
          inverse
            ? "border border-[#c9a86a]/50 bg-white/5 text-[#c9a86a]"
            : "bg-[#5a1c2c] text-white shadow-[0_8px_18px_rgba(90,28,44,0.18)]"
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
          className={`block font-serif text-[1.45rem] tracking-[-0.01em] ${
            inverse ? "text-[#F2EADA]" : "text-[#442E13]"
          }`}
        >
          CaterPro
        </span>
        {!compact && (
          <span
            className={`mt-1 block text-[0.64rem] font-bold uppercase tracking-[0.24em] ${
              inverse ? "text-[#F2EADA]/60" : "text-[#675A4A]"
            }`}
          >
            Catering Marketplace
          </span>
        )}
      </span>
    </Link>
  );
}
