import { deleteApi, getApi, patchApi, postApi, type ApiResult } from "@/lib/api-client";
import type {
  BookingDto,
  ManagerDashboardDto,
  PackageAvailabilityStatus,
  PackageDto,
  PaymentAttemptDto,
  ProfileDto,
} from "@/lib/domain-types";

export type ManagerPackageInput = {
  categoryId?: string;
  name?: string;
  shortDescription?: string;
  description?: string;
  images?: readonly string[];
  pricePerPerson?: string | number;
  minimumGuestCount?: number;
  menuItems?: readonly {
    readonly menuItemId?: string;
    name: string;
    foodCategory: string;
    description?: string;
    imageUrl?: string;
    /** Optional informational item price in BDT; does not change package price. */
    readonly price?: string;
  }[];
  additionalInformation?: string;
  availabilityStatus?: PackageAvailabilityStatus;
};

export type ManagerBookingFilters = {
  readonly bookingStatus?: string;
  readonly eventProgress?: string;
  readonly paymentOutcome?: string;
  readonly eventDateFrom?: string;
  readonly eventDateTo?: string;
  readonly customerName?: string;
  readonly page?: number;
  readonly limit?: number;
};

export function getManagerDashboard(): Promise<ApiResult<ManagerDashboardDto>> {
  return getApi<ManagerDashboardDto>("/api/v1/managers/me/dashboard");
}

export function getManagerProfile(): Promise<ApiResult<ProfileDto>> {
  return getApi<ProfileDto>("/api/v1/managers/me/profile");
}

export function updateManagerProfile(
  body: Record<string, string>,
): Promise<ApiResult<ProfileDto>> {
  return patchApi<ProfileDto>("/api/v1/managers/me/profile", body);
}

export function getManagerPackages(
  filters?: {
    readonly search?: string;
    readonly categoryId?: string;
    readonly minPrice?: string | number;
    readonly maxPrice?: string | number;
    readonly page?: number;
    readonly limit?: number;
  },
): Promise<ApiResult<PackageDto[]>> {
  return getApi<PackageDto[]>("/api/v1/managers/me/packages", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function getManagerPackageById(
  packageId: string,
): Promise<ApiResult<PackageDto>> {
  return getApi<PackageDto>(`/api/v1/managers/me/packages/${encodeURIComponent(packageId)}`);
}

export function createManagerPackage(
  input: ManagerPackageInput,
): Promise<ApiResult<PackageDto>> {
  return postApi<PackageDto>("/api/v1/managers/me/packages", input);
}

export function updateManagerPackage(
  packageId: string,
  input: Partial<ManagerPackageInput>,
): Promise<ApiResult<{ packageId: string; updatedFields: readonly string[] }>> {
  return patchApi(`/api/v1/managers/me/packages/${encodeURIComponent(packageId)}`, input);
}

export function deleteManagerPackage(
  packageId: string,
): Promise<ApiResult<unknown>> {
  return deleteApi(`/api/v1/managers/me/packages/${encodeURIComponent(packageId)}`);
}

export function getManagerBookings(
  filters?: ManagerBookingFilters,
): Promise<ApiResult<BookingDto[]>> {
  return getApi<BookingDto[]>("/api/v1/managers/me/bookings", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function decideBooking(
  bookingId: string,
  decision: "Accept" | "Reject",
): Promise<ApiResult<{ bookingId: string; bookingStatus: string; eventProgress: string }>> {
  return postApi(`/api/v1/bookings/${encodeURIComponent(bookingId)}/decision`, { decision });
}

export function updateEventProgress(
  bookingId: string,
  eventProgress: "Preparation" | "In Progress" | "Completed",
): Promise<ApiResult<{ bookingId: string; eventProgress: string; updatedAt: string }>> {
  return patchApi(`/api/v1/bookings/${encodeURIComponent(bookingId)}/event-progress`, {
    eventProgress,
  });
}

export function getManagerPaymentAttempts(
  filters?: { readonly attemptStatus?: string; readonly bookingId?: string; readonly customerId?: string; readonly page?: number; readonly limit?: number },
): Promise<ApiResult<PaymentAttemptDto[]>> {
  return getApi<PaymentAttemptDto[]>("/api/v1/managers/me/payment-attempts", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function getManagerPaymentAttemptById(
  attemptId: string,
): Promise<ApiResult<PaymentAttemptDto>> {
  return getApi<PaymentAttemptDto>(
    `/api/v1/payment-attempts/${encodeURIComponent(attemptId)}`,
  );
}
