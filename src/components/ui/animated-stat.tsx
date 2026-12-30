"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type AnimatedStatProps = {
  readonly value: number;
  readonly suffix?: string;
  readonly label: string;
  readonly detail?: string;
  readonly tone?: "light" | "dark";
};

export function AnimatedStat({
  value,
  suffix = "",
  label,
  detail,
  tone = "light",
}: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [value]);

  useEffect(() => {
    if (!started) return;

    let frame = 0;
    const startedAt = performance.now();
    const duration = 1300;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, value]);

  const dark = tone === "dark";

  return (
    <motion.div
      ref={ref}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className={`anika-stat-card rounded-[0.875rem] border p-5 sm:p-6 ${
        dark
          ? "border-[#F3AE58]/25 bg-[#442E13] text-[#F2EADA]"
          : "border-[#DBD4C2] bg-white text-[#442E13]"
      }`}
      aria-label={`${value}${suffix} ${label}`}
    >
      <p
        className={`font-serif text-4xl font-normal leading-none sm:text-5xl ${
          dark ? "text-[#F3AE58]" : "text-[#442E13]"
        }`}
      >
        <span aria-hidden="true">
          {display}
          {suffix}
        </span>
      </p>
      <p
        className={`mt-3 text-[0.66rem] font-bold uppercase tracking-[0.16em] ${
          dark ? "text-[#F2EADA]/85" : "text-[#442E13]"
        }`}
      >
        {label}
      </p>
      {detail ? (
        <p className={`mt-2 text-xs leading-6 ${dark ? "text-[#F2EADA]/60" : "text-[#675A4A]"}`}>
          {detail}
        </p>
      ) : null}
      <span
        className={`mt-4 block h-px w-full origin-left ${
          dark ? "bg-[#F3AE58]/40" : "bg-[#DBD4C2]"
        }`}
        aria-hidden="true"
      />
    </motion.div>
  );
}
