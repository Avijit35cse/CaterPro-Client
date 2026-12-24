"use client";

import { InfoIcon, SpinnerIcon } from "@/components/ui/icons";

type DashboardLoadingProps = {
  readonly label?: string;
};

export function DashboardLoading({
  label = "Loading live data...",
}: DashboardLoadingProps) {
  return (
    <div className="surface-card flex items-center justify-center gap-3 p-10">
      <SpinnerIcon className="h-5 w-5 animate-spin text-brand" />
      <p className="text-sm text-ink-muted" role="status">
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
    <div className="status-note flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex gap-3">
        <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#a33f34]" />
        <div>
          <p className="font-semibold">Unable to load live data</p>
          <p className="mt-1 text-sm" role="alert">
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary w-fit">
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
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));

  return (
    <section className="surface-card p-6">
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      {buckets.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">{emptyLabel}</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {buckets.map((bucket) => (
            <li key={bucket.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-ink">{bucket.key}</span>
                <span className="tabular-nums text-ink-muted">{bucket.count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-paper-strong">
                <div
                  className="h-full rounded-full bg-brand"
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
  const max = Math.max(
    1,
    ...buckets.map((bucket) => Number(bucket.revenueReceived) || 0),
  );

  return (
    <section className="surface-card p-6">
      <h3 className="font-serif text-xl text-ink">Verified monthly revenue</h3>
      {buckets.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No backend-verified successful payments yet.
        </p>
      ) : (
        <div className="mt-5 flex h-40 items-end gap-3 overflow-x-auto pb-1">
          {buckets.map((bucket) => {
            const amount = Number(bucket.revenueReceived) || 0;
            return (
              <div key={bucket.month} className="flex min-w-[5rem] flex-1 flex-col items-center gap-2">
                <span className="text-xs tabular-nums text-ink-muted">
                  {amount.toLocaleString("en-BD")}
                </span>
                <div
                  className="w-full max-w-[3rem] rounded-t-lg bg-accent"
                  style={{ height: `${Math.max(6, (amount / max) * 100)}%` }}
                  title={`${bucket.month}: BDT ${bucket.revenueReceived}`}
                />
                <span className="text-xs font-medium text-ink">{bucket.month}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
