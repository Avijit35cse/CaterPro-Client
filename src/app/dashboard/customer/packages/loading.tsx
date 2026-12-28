import { CatalogCardGridSkeleton } from "@/components/ui/catalog-states";

export default function CustomerPackagesLoading() {
  return (
    <div className="space-y-8">
      <div className="surface-card space-y-3 p-6">
        <div className="h-4 w-32 animate-pulse rounded bg-[#DBD4C2]/70" />
        <div className="h-9 w-2/3 animate-pulse rounded bg-[#DBD4C2]/70" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-[#F2EADA]" />
      </div>
      <CatalogCardGridSkeleton count={6} />
    </div>
  );
}
