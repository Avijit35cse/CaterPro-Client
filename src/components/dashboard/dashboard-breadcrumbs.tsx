import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/icons";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type DashboardBreadcrumbsProps = {
  items: BreadcrumbItem[];
};

export function DashboardBreadcrumbs({ items }: DashboardBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#66716A]">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
            {index > 0 && (
              <ChevronDownIcon
                className="h-3 w-3 -rotate-90 text-[#A4ADA7]"
                aria-hidden="true"
              />
            )}
            {item.href && index < items.length - 1 ? (
              <Link
                href={item.href}
                className="rounded-md px-1 py-0.5 font-medium transition-colors hover:bg-white hover:text-[#173D32]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={index === items.length - 1 ? "page" : undefined}
                className="px-1 py-0.5 font-semibold text-[#252923]"
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
