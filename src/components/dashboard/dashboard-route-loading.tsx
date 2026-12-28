export function DashboardRouteLoading() {
  return (
    <div className="space-y-6 sm:space-y-8" role="status" aria-live="polite">
      <span className="sr-only">Loading dashboard workspace...</span>
      <div className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="dashboard-skeleton h-3 w-28 rounded-full" />
          <div className="dashboard-skeleton h-8 w-2/3 max-w-md rounded-lg" />
          <div className="dashboard-skeleton h-3 w-full max-w-xl rounded-full" />
        </div>
        <div className="dashboard-skeleton h-10 w-32 shrink-0 rounded-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="surface-card space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="dashboard-skeleton h-3 w-24 rounded-full" />
              <div className="dashboard-skeleton h-10 w-10 rounded-xl" />
            </div>
            <div className="dashboard-skeleton h-9 w-20 rounded-lg" />
            <div className="dashboard-skeleton h-3 w-32 rounded-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="surface-card space-y-5 p-5 sm:p-6">
            <div className="space-y-2">
              <div className="dashboard-skeleton h-6 w-44 rounded-md" />
              <div className="dashboard-skeleton h-3 w-56 rounded-full" />
            </div>
            <div className="dashboard-skeleton h-48 w-full rounded-[1rem]" />
          </div>
        ))}
      </div>
    </div>
  );
}
