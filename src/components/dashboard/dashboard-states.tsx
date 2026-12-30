"use client";

import { useId } from "react";
import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";
import { formatBdt } from "@/lib/format";

type DashboardLoadingProps = {
  readonly label?: string;
};

export function DashboardLoading({
  label = "Loading live data...",
}: DashboardLoadingProps) {
  return (
    <div className="surface-card flex min-h-40 items-center justify-center gap-3 p-8">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FCE9D2] text-[#442E13]"
        aria-hidden="true"
      >
        <SpinnerIcon className="h-5 w-5 animate-spin" />
      </span>
      <p className="text-sm font-medium text-[#675A4A]" role="status">
        {label}
      </p>
    </div>
  );
}

type DashboardErrorProps = {
  readonly message: string;
  readonly onRetry?: () => void;
};

export function DashboardError({ message, onRetry }: DashboardErrorProps) {
  return (
    <div
      className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
      style={{ borderColor: "#DE6F6F" }}
    >
      <div className="flex gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBE7E7] text-[#DE6F6F]"
          aria-hidden="true"
        >
          <InfoIcon className="h-5 w-5" />
        </span>
        <div>
          <p className="font-semibold text-[#442E13]">Unable to load live data</p>
          <p className="mt-1 text-sm leading-6 text-[#675A4A]" role="alert">
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary w-fit shrink-0">
          Try again
        </button>
      )}
    </div>
  );
}

type DistributionBarsProps = {
  readonly title: string;
  readonly buckets: readonly { readonly key: string; readonly count: number }[];
  readonly emptyLabel?: string;
};

/** Lightweight horizontal bar chart for MongoDB aggregation buckets. */
export function DistributionBars({
  title,
  buckets,
  emptyLabel = "No records yet.",
}: DistributionBarsProps) {
  const titleId = useId();
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));

  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby={titleId}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id={titleId} className="font-serif text-xl font-normal tracking-[0.02em] text-[#442E13]">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#675A4A]">
            Recorded totals for the current data.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#DBD4C2] bg-[#F2EADA] px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#675A4A]">
          {buckets.length} {buckets.length === 1 ? "group" : "groups"}
        </span>
      </div>
      {buckets.length === 0 ? (
        <p className="mt-5 text-sm text-[#675A4A]" role="status">
          {emptyLabel}
        </p>
      ) : (
        <ul className="mt-5 grid gap-3" aria-label={`${title} data summary`}>
          {buckets.map((bucket) => (
            <li
              key={bucket.key}
              className="rounded-[0.75rem] border border-[#DBD4C2]/75 bg-[#F8F1E5] px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-[#442E13]">{bucket.key}</span>
                <span className="rounded-full border border-[#DBD4C2] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#675A4A]">
                  {bucket.count}
                </span>
              </div>
              <div
                className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#DBD4C2]/45"
                aria-hidden="true"
              >
                <div
                  className="chart-fill h-full rounded-full"
                  style={{ width: `${(bucket.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type MonthlyRevenueChartProps = {
  readonly buckets: readonly {
    readonly month: string;
    readonly revenueReceived: string;
    readonly successfulTransactions: number;
  }[];
  readonly title?: string;
};

export function MonthlyRevenueChart({
  buckets,
  title = "Verified monthly revenue",
}: MonthlyRevenueChartProps) {
  const titleId = useId();
  const max = Math.max(
    1,
    ...buckets.map((bucket) => Number(bucket.revenueReceived) || 0),
  );
  const total = buckets.reduce(
    (sum, bucket) => sum + (Number(bucket.revenueReceived) || 0),
    0,
  );

  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={titleId} className="font-serif text-xl font-normal tracking-[0.02em] text-[#442E13]">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#675A4A]">
            Backend-verified successful payments by month.
          </p>
        </div>
        {buckets.length > 0 ? (
          <span className="rounded-full bg-[#442E13] px-3 py-1.5 text-xs font-semibold text-[#F3AE58]">
            {formatBdt(total)} total
          </span>
        ) : null}
      </div>
      {buckets.length === 0 ? (
        <p className="mt-5 text-sm text-[#675A4A]" role="status">
          No backend-verified successful payments yet.
        </p>
      ) : (
        <>
          <div
            className="dashboard-chart-grid mt-5 overflow-x-auto rounded-[1rem] border border-[#DBD4C2] bg-[linear-gradient(180deg,#F8F1E5_0%,#FFFFFF_100%)] px-4 pb-4 pt-5"
            aria-hidden="true"
          >
            <div className="flex h-48 min-w-max items-end gap-5">
              {buckets.map((bucket) => {
                const amount = Number(bucket.revenueReceived) || 0;
                return (
                  <div
                    key={bucket.month}
                    className="flex min-w-[5rem] flex-1 flex-col items-center gap-2"
                  >
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums text-[#675A4A]">
                      {amount.toLocaleString("en-BD")}
                    </span>
                    <div className="flex h-32 w-full items-end justify-center">
                      <div
                        className="chart-column-fill w-full max-w-[2.75rem] rounded-t-full"
                        style={{ height: `${Math.max(8, (amount / max) * 100)}%` }}
                        title={`${bucket.month}: BDT ${bucket.revenueReceived}`}
                      />
                    </div>
                    <span className="rounded-full border border-[#DBD4C2] bg-white px-2.5 py-0.5 text-[0.68rem] font-semibold text-[#442E13]">
                      {bucket.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <ul
            className="mt-4 grid gap-2.5 sm:grid-cols-2"
            aria-label={`${title} data summary`}
          >
            {buckets.map((bucket) => {
              const amount = Number(bucket.revenueReceived) || 0;
              return (
                <li
                  key={bucket.month}
                  className="flex items-center justify-between gap-3 rounded-full border border-[#DBD4C2] bg-[#F8F1E5] px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[#442E13]">{bucket.month}</span>
                  <span className="text-right tabular-nums text-[#675A4A]">
                    {formatBdt(amount)} · {bucket.successfulTransactions} successful{" "}
                    {bucket.successfulTransactions === 1 ? "transaction" : "transactions"}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
