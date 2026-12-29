import { formatBdt } from "@/lib/format";
import type { PackageAvailabilityStatus, PublicTestimonialDto } from "@/lib/domain-types";

const PUBLIC_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

/**
 * Server Components must fetch the Express API directly. Fetching the public
 * Client origin from the Next server can fail behind rewrites or deployments.
 */
function getServerApiBaseUrl(): string | null {
  const configured = process.env.API_PROXY_TARGET?.trim() || "http://localhost:5000";

  try {
    const parsed = new URL(configured);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function getCatalogBaseUrl(): string {
  if (typeof window === "undefined") {
    return getServerApiBaseUrl() ?? PUBLIC_API_BASE_URL;
  }
  return PUBLIC_API_BASE_URL;
}

/** Public catalog types mirror `docs/07-api-documentation.md` 5.1. */
export type PublicCategory = {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly imageOrIcon?: string;
};

export type PublicPackageCard = {
  readonly id: string;
  readonly name: string;
  readonly shortDescription: string;
  readonly categoryId: string;
  readonly category: string;
  readonly pricePerPerson: string;
  readonly minimumGuestCount: number;
  readonly image: string | null;
  readonly availabilityStatus: PackageAvailabilityStatus;
};

export type PublicPackageMenuItem = {
  readonly menuItemId: string;
  readonly name: string;
  readonly description?: string;
  readonly foodCategory: string;
  readonly imageUrl?: string;
  /** Informational item price in BDT; never part of the package price. */
  readonly price?: string;
};

export type PublicManagerBusinessInfo = {
  readonly managerName: string;
  readonly businessName?: string;
  readonly description?: string;
  readonly contactNumber?: string;
  readonly address?: string;
  readonly imageUrl?: string;
};

export type PublicPackageDetail = {
  readonly id: string;
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly images: readonly string[];
  readonly categoryId: string;
  readonly category: string;
  readonly pricePerPerson: string;
  readonly minimumGuestCount: number;
  readonly menuItems: readonly PublicPackageMenuItem[];
  readonly additionalInformation?: string;
  readonly isFeatured: boolean;
  readonly availabilityStatus: PackageAvailabilityStatus;
  readonly managerBusinessInfo: PublicManagerBusinessInfo | null;
};

export type PaginationMeta = {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
};

export const PACKAGE_SORT_OPTIONS = [
  { value: "createdAtDesc", label: "Newest first" },
  { value: "priceAsc", label: "Price per person: low to high" },
  { value: "priceDesc", label: "Price per person: high to low" },
] as const;

export type PackageSort = (typeof PACKAGE_SORT_OPTIONS)[number]["value"];

export type CatalogQuery = Readonly<Record<string, string | undefined>>;

export type CatalogErrorDetail = {
  readonly field: string;
  readonly message: string;
};

export type CatalogMeta = {
  readonly pagination: PaginationMeta;
};

export type CatalogResult<T> =
  | { readonly ok: true; readonly data: T; readonly meta?: CatalogMeta }
  | {
      readonly ok: false;
      readonly status: number;
      readonly message: string;
      readonly details?: readonly CatalogErrorDetail[];
    };

function buildUrl(path: string, query?: CatalogQuery): string {
  const url = new URL(`${getCatalogBaseUrl()}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, value);
      }
    }
  }
  return url.toString();
}

async function requestCatalog<T>(
  path: string,
  query?: CatalogQuery,
): Promise<CatalogResult<T>> {
  try {
    const response = await fetch(buildUrl(path, query), {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const errorObject =
        typeof payload === "object" && payload !== null && "error" in payload
          ? (payload as { error?: { message?: unknown; details?: unknown } }).error
          : undefined;
      const message =
        typeof errorObject?.message === "string" && errorObject.message.length > 0
          ? errorObject.message
          : `The catalog service returned HTTP ${response.status}.`;
      const details = Array.isArray(errorObject?.details)
        ? (errorObject.details as CatalogErrorDetail[])
        : undefined;
      return {
        ok: false,
        status: response.status,
        message,
        ...(details && details.length > 0 ? { details } : {}),
      };
    }

    if (
      typeof payload !== "object" ||
      payload === null ||
      !("success" in payload) ||
      (payload as { success?: unknown }).success !== true ||
      !("data" in payload)
    ) {
      return {
        ok: false,
        status: response.status,
        message: "The catalog service returned an unexpected response.",
      };
    }

    const body = payload as { data: T; meta?: CatalogMeta };
    return body.meta
      ? { ok: true, data: body.data, meta: body.meta }
      : { ok: true, data: body.data };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Could not reach the catalog service. Please try again.",
    };
  }
}

export function getCategories(query?: CatalogQuery): Promise<CatalogResult<PublicCategory[]>> {
  return requestCatalog<PublicCategory[]>("/api/v1/categories", query);
}

export function getPackages(
  query?: CatalogQuery,
): Promise<CatalogResult<PublicPackageCard[]>> {
  return requestCatalog<PublicPackageCard[]>("/api/v1/packages", query);
}

export function getFeaturedPackages(
  query?: CatalogQuery,
): Promise<CatalogResult<PublicPackageCard[]>> {
  return requestCatalog<PublicPackageCard[]>("/api/v1/packages/featured", query);
}

export function getPackageById(
  packageId: string,
): Promise<CatalogResult<PublicPackageDetail>> {
  return requestCatalog<PublicPackageDetail>(
    `/api/v1/packages/${encodeURIComponent(packageId)}`,
  );
}

export function getTestimonials(
  query?: CatalogQuery,
): Promise<CatalogResult<PublicTestimonialDto[]>> {
  return requestCatalog<PublicTestimonialDto[]>("/api/v1/testimonials", query);
}

/** Formats the decimal-compatible price string returned by the catalog API. */
export function formatCatalogPrice(amount: string): string {
  const numeric = Number(amount);
  return Number.isFinite(numeric) ? formatBdt(numeric) : `BDT ${amount}`;
}

/** Extracts a single string value from Next.js request search params. */
export function firstSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}
