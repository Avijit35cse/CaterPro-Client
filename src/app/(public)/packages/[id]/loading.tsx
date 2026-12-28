export default function PackageDetailLoading() {
  return (
    <main
      id="main-content"
      className="min-w-0 bg-[#F2EADA]"
      aria-label="Loading package details"
      aria-busy="true"
    >
      <section className="bg-[#442E13]">
        <div className="container-shell py-12 sm:py-16 lg:py-20">
          <div className="h-5 w-36 animate-pulse rounded bg-[#F2EADA]/15" />
          <div className="mt-8 min-w-0 max-w-4xl space-y-4">
            <div className="h-4 w-28 animate-pulse rounded bg-[#F3AE58]/60" />
            <div className="h-14 w-4/5 animate-pulse rounded bg-[#F2EADA]/15 sm:h-20" />
            <div className="h-5 w-full max-w-2xl animate-pulse rounded bg-[#F2EADA]/10" />
            <div className="h-5 w-3/4 max-w-xl animate-pulse rounded bg-[#F2EADA]/10" />
          </div>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-[#F3AE58] via-[#DE6F6F] to-transparent" />
      </section>

      <section className="container-shell min-w-0 py-14 sm:py-18 lg:py-20">
        <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:gap-10 xl:gap-14">
          <div className="min-w-0">
            <div className="aspect-[4/3] animate-pulse rounded-[0.875rem] border border-[#DBD4C2] bg-[#DBD4C2]/65" />
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-[4/3] animate-pulse rounded-[0.65rem] bg-[#DBD4C2]/65"
                />
              ))}
            </div>
          </div>

          <aside className="min-w-0 space-y-6">
            <div className="surface-card h-[28rem] animate-pulse bg-white" />
            <div className="surface-card h-48 animate-pulse bg-white" />
          </aside>

          <div className="min-w-0 space-y-7">
            <div className="surface-card h-52 animate-pulse bg-white" />
            <div className="surface-card h-72 animate-pulse bg-white" />
          </div>
        </div>
      </section>
    </main>
  );
}
