"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type SummaryCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
};

type ParsedValue = {
  readonly end: number;
  readonly format: (amount: number) => string;
};

function parseDisplayValue(raw: string): ParsedValue | null {
  const match = raw.match(/^([^0-9-]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;

  const end = Number(match[2].replace(/,/g, ""));
  if (!Number.isFinite(end)) return null;

  const prefix = match[1];
  const suffix = match[3];
  return {
    end,
    format: (amount: number) =>
      `${prefix}${Math.round(amount).toLocaleString("en-BD")}${suffix}`,
  };
}

export function SummaryCard({ label, value, hint, icon }: SummaryCardProps) {
  const raw = typeof value === "number" ? value.toLocaleString("en-BD") : String(value);
  const parsed = useMemo(() => parseDisplayValue(raw), [raw]);
  const [display, setDisplay] = useState(() => (parsed ? parsed.format(0) : raw));
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !parsed) return;

    let frame = 0;
    let cancelled = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const runCount = () => {
      if (reduceMotion) {
        frame = requestAnimationFrame(() => {
          if (!cancelled) setDisplay(parsed.format(parsed.end));
        });
        return;
      }

      const startedAt = performance.now();
      const duration = 1200;

      const tick = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(parsed.format(parsed.end * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };

      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          runCount();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [parsed]);

  return (
    <article
      ref={cardRef}
      className="surface-card summary-card flex h-full flex-col p-5 sm:p-6"
      aria-label={`${label}: ${raw}`}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#675A4A]">
          {label}
        </p>
        {icon && (
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F3AE58]/45 bg-[#FCE9D2] text-[#442E13]"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <p
        className="mt-4 break-words font-serif text-[2rem] font-normal leading-none tracking-[0.01em] text-[#442E13] tabular-nums"
        aria-hidden="true"
      >
        {display}
      </p>
      {hint && <p className="mt-3 text-xs leading-5 text-[#675A4A]">{hint}</p>}
    </article>
  );
}
