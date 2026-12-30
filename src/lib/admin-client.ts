import { deleteApi, getApi, patchApi, postApi, type ApiResult } from "@/lib/api-client";
import type {
  AdminBookingDetailDto,
  AdminCustomerDetailDto,
  AdminDashboardDto,
  AdminManagerDetailDto,
  AdminPaymentAttemptDto,
  AdminReviewDto,
  BookingDto,
  BookingIssueAdminNoteDto,
  BookingIssueDto,
  BookingIssueStatus,
  CategoryDto,
  ManagerAccessRequestDto,
  PackageDto,
  TestimonialPublicationDto,
  UserSummaryDto,
} from "@/lib/domain-types";

export type AdminBookingFilters = {
  readonly customerName?: string;
  readonly managerId?: string;
  readonly eventDateFrom?: string;
  readonly eventDateTo?: string;
  readonly bookingStatus?: string;
  readonly eventProgress?: string;
  readonly attemptStatus?: string;
  readonly paymentOutcome?: string;
  readonly page?: number;
  readonly limit?: number;
};

export type AdminPaymentAttemptFilters = {
  readonly attemptStatus?: string;
  readonly bookingId?: string;
  readonly customerId?: string;
  readonly managerId?: string;
  readonly createdAtFrom?: string;
  readonly createdAtTo?: string;
  readonly page?: number;
  readonly limit?: number;
};

export type AdminUserFilters = {
  readonly search?: string;
  readonly managerActive?: boolean;
  readonly page?: number;
  readonly limit?: number;
};

export type AdminBookingIssueFilters = {
  readonly bookingId?: string;
  readonly status?: BookingIssueStatus;
  readonly page?: number;
  readonly limit?: number;
};

export function getAdminDashboard(): Promise<ApiResult<AdminDashboardDto>> {
  return getApi<AdminDashboardDto>("/api/v1/admin/dashboard");
}

export function getAdminBookings(
  filters?: AdminBookingFilters,
): Promise<ApiResult<BookingDto[]>> {
  return getApi<BookingDto[]>("/api/v1/admin/bookings", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function getAdminBookingById(
  bookingId: string,
): Promise<ApiResult<AdminBookingDetailDto>> {
  return getApi<AdminBookingDetailDto>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}`,
  );
}

export function getAdminReviews(
  filters?: { readonly page?: number; readonly limit?: number },
): Promise<ApiResult<AdminReviewDto[]>> {
  return getApi<AdminReviewDto[]>("/api/v1/admin/reviews", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function publishAdminReview(
  reviewId: string,
): Promise<ApiResult<TestimonialPublicationDto>> {
  return postApi<TestimonialPublicationDto>(
    `/api/v1/admin/reviews/${encodeURIComponent(reviewId)}/publication`,
    {},
  );
}

export function unpublishAdminReview(
  reviewId: string,
): Promise<ApiResult<TestimonialPublicationDto>> {
  return deleteApi<TestimonialPublicationDto>(
    `/api/v1/admin/reviews/${encodeURIComponent(reviewId)}/publication`,
  );
}

export function getAdminBookingIssues(
  filters?: AdminBookingIssueFilters,
): Promise<ApiResult<BookingIssueDto[]>> {
  return getApi<BookingIssueDto[]>("/api/v1/admin/booking-issues", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function addAdminBookingIssueNote(
  issueId: string,
  note: string,
): Promise<ApiResult<{
  readonly issueId: string;
  readonly note: BookingIssueAdminNoteDto;
  readonly updatedAt: string;
}>> {
  return postApi(
    `/api/v1/admin/booking-issues/${encodeURIComponent(issueId)}/notes`,
    { note },
  );
}

export function updateAdminBookingIssueStatus(
  issueId: string,
  status: BookingIssueStatus,
): Promise<ApiResult<{
  readonly issueId: string;
  readonly status: BookingIssueStatus;
  readonly resolvedAt?: string;
  readonly resolvedBy?: string;
  readonly updatedAt: string;
}>> {
  return patchApi(
    `/api/v1/admin/booking-issues/${encodeURIComponent(issueId)}/status`,
    { status },
  );
}

export function getAdminPaymentAttempts(
  filters?: AdminPaymentAttemptFilters,
): Promise<ApiResult<AdminPaymentAttemptDto[]>> {
  return getApi<AdminPaymentAttemptDto[]>("/api/v1/admin/payment-attempts", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function getAdminPaymentAttemptById(
  attemptId: string,
): Promise<ApiResult<AdminPaymentAttemptDto>> {
  return getApi<AdminPaymentAttemptDto>(
    `/api/v1/payment-attempts/${encodeURIComponent(attemptId)}`,
  );
}

export function getAdminCustomers(
  filters?: { readonly search?: string; readonly page?: number; readonly limit?: number },
): Promise<ApiResult<UserSummaryDto[]>> {
  return getApi<UserSummaryDto[]>("/api/v1/admin/customers", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function getAdminCustomerById(
  userId: string,
): Promise<ApiResult<AdminCustomerDetailDto>> {
  return getApi<AdminCustomerDetailDto>(
    `/api/v1/admin/customers/${encodeURIComponent(userId)}`,
  );
}

export function getAdminManagers(
  filters?: AdminUserFilters,
): Promise<ApiResult<UserSummaryDto[]>> {
  return getApi<UserSummaryDto[]>("/api/v1/admin/managers", {
    query: filters as Record<string, string | number | boolean | undefined>,
  });
}

export function getAdminManagerById(
  userId: string,
): Promise<ApiResult<AdminManagerDetailDto>> {
  return getApi<AdminManagerDetailDto>(
    `/api/v1/admin/managers/${encodeURIComponent(userId)}`,
  );
}

export function setManagerActive(
  userId: string,
  managerActive: boolean,
): Promise<ApiResult<{ userId: string; activationState: boolean }>> {
  return patchApi(`/api/v1/admin/managers/${encodeURIComponent(userId)}`, { managerActive });
}

export function setUserRole(
  userId: string,
  role: "Customer" | "Catering Manager" | "Admin",
): Promise<ApiResult<{ userId: string; role: string }>> {
  return patchApi(`/api/v1/admin/users/${encodeURIComponent(userId)}/role`, { role });
}

export function getAdminManagerAccessRequests(
  filters?: { readonly status?: string; readonly page?: number; readonly limit?: number },
): Promise<ApiResult<ManagerAccessRequestDto[]>> {
  return getApi<ManagerAccessRequestDto[]>("/api/v1/admin/manager-access-requests", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function decideManagerAccessRequest(
  requestId: string,
  decision: "Approved" | "Rejected",
): Promise<ApiResult<{ requestId: string; status: string; userId: string; role: string }>> {
  return patchApi(
    `/api/v1/admin/manager-access-requests/${encodeURIComponent(requestId)}`,
    { decision },
  );
}

export function getAdminCategories(
  filters?: { readonly search?: string; readonly page?: number; readonly limit?: number },
): Promise<ApiResult<CategoryDto[]>> {
  return getApi<CategoryDto[]>("/api/v1/admin/categories", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function uploadAdminCategoryImage(
  imageDataUrl: string,
): Promise<ApiResult<{ readonly url: string }>> {
  return postApi<{ readonly url: string }>("/api/v1/admin/categories/upload-image", {
    image: imageDataUrl,
  });
}

export function createAdminCategory(
  input: { readonly name: string; readonly description?: string; readonly imageOrIcon?: string },
): Promise<ApiResult<CategoryDto>> {
  return postApi<CategoryDto>("/api/v1/admin/categories", input);
}

export function updateAdminCategory(
  categoryId: string,
  input: { readonly name?: string; readonly description?: string; readonly imageOrIcon?: string },
): Promise<ApiResult<CategoryDto>> {
  return patchApi<CategoryDto>(
    `/api/v1/admin/categories/${encodeURIComponent(categoryId)}`,
    input,
  );
}

export function deleteAdminCategory(categoryId: string): Promise<ApiResult<undefined>> {
  return deleteApi<undefined>(`/api/v1/admin/categories/${encodeURIComponent(categoryId)}`);
}

export function getAdminPackages(
  filters?: {
    readonly search?: string;
    readonly categoryId?: string;
    readonly managerId?: string;
    readonly minPrice?: string | number;
    readonly maxPrice?: string | number;
    readonly page?: number;
    readonly limit?: number;
  },
): Promise<ApiResult<PackageDto[]>> {
  return getApi<PackageDto[]>("/api/v1/admin/packages", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function updateAdminPackage(
  packageId: string,
  input: Readonly<Record<string, unknown>>,
): Promise<ApiResult<{ packageId: string; updatedFields: readonly string[] }>> {
  return patchApi(`/api/v1/admin/packages/${encodeURIComponent(packageId)}`, input);
}

export function deleteAdminPackage(packageId: string): Promise<ApiResult<undefined>> {
  return deleteApi<undefined>(`/api/v1/admin/packages/${encodeURIComponent(packageId)}`);
}
