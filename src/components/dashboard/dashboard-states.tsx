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
    <div className="surface-card flex min-h-32 items-center justify-center gap-3 p-8">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F0EB] text-[#173D32]"
        aria-hidden="true"
      >
        <SpinnerIcon className="h-5 w-5 animate-spin" />
      </span>
      <p className="text-sm font-medium text-[#66716A]" role="status">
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
      style={{ borderColor: "#E8C9C4" }}
    >
      <div className="flex gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBF0EE] text-[#A94438]"
          aria-hidden="true"
        >
          <InfoIcon className="h-5 w-5" />
        </span>
        <div>
          <p className="font-semibold text-[#252923]">Unable to load live data</p>
          <p className="mt-1 text-sm leading-6 text-[#66716A]" role="alert">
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
      <h3 id={titleId} className="text-base font-semibold text-[#252923]">
        {title}
      </h3>
      <p className="mt-1 text-xs leading-5 text-[#66716A]">
        Recorded totals for the current data.
      </p>
      {buckets.length === 0 ? (
        <p className="mt-5 text-sm text-[#66716A]" role="status">
          {emptyLabel}
        </p>
      ) : (
        <ul className="mt-5 space-y-3.5" aria-label={`${title} data summary`}>
          {buckets.map((bucket) => (
            <li key={bucket.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-[#252923]">{bucket.key}</span>
                <span className="font-semibold tabular-nums text-[#66716A]">
                  {bucket.count}
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-[#EDF1EC]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#173D32]"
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
};

export function MonthlyRevenueChart({ buckets }: MonthlyRevenueChartProps) {
  const titleId = useId();
  const max = Math.max(
    1,
    ...buckets.map((bucket) => Number(bucket.revenueReceived) || 0),
  );

  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby={titleId}>
      <h3 id={titleId} className="text-base font-semibold text-[#252923]">
        Verified monthly revenue
      </h3>
      <p className="mt-1 text-xs leading-5 text-[#66716A]">
        Backend-verified successful payments by month.
      </p>
      {buckets.length === 0 ? (
        <p className="mt-5 text-sm text-[#66716A]" role="status">
          No backend-verified successful payments yet.
        </p>
      ) : (
        <>
          <div
            className="mt-5 overflow-x-auto rounded-xl border border-[#E2E6DF] bg-[#FAFBF8] px-4 pb-3 pt-4"
            aria-hidden="true"
          >
            <div className="flex h-44 min-w-max items-end gap-4">
              {buckets.map((bucket) => {
                const amount = Number(bucket.revenueReceived) || 0;
                return (
                  <div
                    key={bucket.month}
                    className="flex min-w-[5rem] flex-1 flex-col items-center gap-2"
                  >
                    <span className="text-xs tabular-nums text-[#66716A]">
                      {amount.toLocaleString("en-BD")}
                    </span>
                    <div className="flex h-28 w-full items-end justify-center">
                      <div
                        className="w-full max-w-[2.75rem] rounded-t-lg bg-[#C87553]"
                        style={{ height: `${Math.max(6, (amount / max) * 100)}%` }}
                        title={`${bucket.month}: BDT ${bucket.revenueReceived}`}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#252923]">
                      {bucket.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <ul
            className="mt-4 grid gap-2 sm:grid-cols-2"
            aria-label="Verified monthly revenue data summary"
          >
            {buckets.map((bucket) => {
              const amount = Number(bucket.revenueReceived) || 0;
              return (
                <li
                  key={bucket.month}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E6DF] px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-[#252923]">{bucket.month}</span>
                  <span className="text-right tabular-nums text-[#66716A]">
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
