import { deleteApi, getApi, getApiFile, patchApi, postApi, type ApiResult } from "@/lib/api-client";
import type {
  BookingCreatedDto,
  BookingDto,
  BookingIssueCreatedDto,
  CustomerDashboardDto,
  NotificationDto,
  PaymentAttemptDto,
  PaymentInitiationDto,
  ProfileDto,
  ReviewDto,
  WishlistAddResultDto,
  WishlistItemDto,
} from "@/lib/domain-types";

export type CustomerBookingFilters = {
  readonly bookingStatus?: string;
  readonly eventProgress?: string;
  readonly paymentOutcome?: string;
  readonly eventDateFrom?: string;
  readonly eventDateTo?: string;
  readonly page?: number;
  readonly limit?: number;
};

export type NewBookingInput = {
  readonly packageId: string;
  readonly eventType: string;
  readonly eventDate: string;
  readonly eventLocation: string;
  readonly guestCount: number;
  readonly specialRequirements?: string;
};

export function getCustomerDashboard(): Promise<ApiResult<CustomerDashboardDto>> {
  return getApi<CustomerDashboardDto>("/api/v1/customers/me/dashboard");
}

export function getCustomerProfile(): Promise<ApiResult<ProfileDto>> {
  return getApi<ProfileDto>("/api/v1/customers/me/profile");
}

export function updateCustomerProfile(
  body: Readonly<Record<string, string>>,
): Promise<ApiResult<ProfileDto>> {
  return patchApi<ProfileDto>("/api/v1/customers/me/profile", body);
}

export function getCustomerBookings(
  filters?: CustomerBookingFilters,
): Promise<ApiResult<BookingDto[]>> {
  return getApi<BookingDto[]>("/api/v1/customers/me/bookings", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function createBooking(
  input: NewBookingInput,
): Promise<ApiResult<BookingCreatedDto>> {
  return postApi<BookingCreatedDto>("/api/v1/bookings", input);
}

export function getBookingById(
  bookingId: string,
): Promise<ApiResult<BookingDto>> {
  return getApi<BookingDto>(`/api/v1/bookings/${encodeURIComponent(bookingId)}`);
}

export function downloadBookingQuotation(
  bookingId: string,
): Promise<ApiResult<Blob>> {
  return getApiFile(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/quotation.pdf`,
  );
}

export function cancelBooking(
  bookingId: string,
): Promise<ApiResult<{ bookingId: string; bookingStatus: string; eventProgress: string }>> {
  return postApi<{ bookingId: string; bookingStatus: string; eventProgress: string }>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/cancellation`,
    {},
  );
}

export function reportBookingIssue(
  bookingId: string,
  input: { readonly description: string },
): Promise<ApiResult<BookingIssueCreatedDto>> {
  return postApi<BookingIssueCreatedDto>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/issues`,
    input,
  );
}

export function getBookingPaymentAttempts(
  bookingId: string,
): Promise<ApiResult<PaymentAttemptDto[]>> {
  return getApi<PaymentAttemptDto[]>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/payment-attempts`,
  );
}

export function getCustomerPaymentAttempts(
  filters?: {
    readonly attemptStatus?: string;
    readonly bookingId?: string;
    readonly page?: number;
    readonly limit?: number;
  },
): Promise<ApiResult<PaymentAttemptDto[]>> {
  return getApi<PaymentAttemptDto[]>("/api/v1/customers/me/payment-attempts", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function initiatePayment(
  bookingId: string,
  idempotencyKey?: string,
): Promise<ApiResult<PaymentInitiationDto>> {
  return postApi<PaymentInitiationDto>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/payment-attempts`,
    {},
    idempotencyKey ? { headers: { "Idempotency-Key": idempotencyKey } } : undefined,
  );
}

export function submitReview(
  bookingId: string,
  input: { readonly rating: number; readonly text?: string },
): Promise<ApiResult<ReviewDto>> {
  return postApi<ReviewDto>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}/reviews`,
    input,
  );
}

export function getNotifications(
  filters?: { readonly readState?: string; readonly page?: number; readonly limit?: number },
): Promise<ApiResult<NotificationDto[]>> {
  return getApi<NotificationDto[]>("/api/v1/notifications", {
    query: filters as Record<string, string | number | undefined>,
  });
}

export function markNotificationRead(
  notificationId: string,
): Promise<ApiResult<{ notificationId: string; readState: string; readAt: string }>> {
  return patchApi(
    `/api/v1/notifications/${encodeURIComponent(notificationId)}`,
    { readState: "Read" },
  );
}

export function requestManagerAccess(): Promise<ApiResult<{
  requestId: string;
  status: string;
  submittedAt: string;
}>> {
  return postApi("/api/v1/manager-access-requests", {});
}

export function getWishlist(): Promise<ApiResult<WishlistItemDto[]>> {
  return getApi<WishlistItemDto[]>("/api/v1/customers/me/wishlist");
}

export function addToWishlist(
  packageId: string,
): Promise<ApiResult<WishlistAddResultDto>> {
  return postApi<WishlistAddResultDto>(
    "/api/v1/customers/me/wishlist",
    { packageId },
  );
}

export function removeFromWishlist(
  packageId: string,
): Promise<ApiResult<unknown>> {
  return deleteApi(
    `/api/v1/customers/me/wishlist/${encodeURIComponent(packageId)}`,
  );
}

export function getAiChatReply(input: {
  readonly messages: readonly { readonly role: "user" | "assistant"; readonly content: string }[];
  readonly guestCount?: number;
  readonly budget?: string;
  readonly eventType?: string;
  readonly preferences?: string;
}): Promise<ApiResult<{
  reply: string;
  groundedPackageReferences: readonly {
    readonly id: string;
    readonly name: string;
    readonly pricePerPerson: string;
    readonly currency: string;
  }[];
  readonly catalogEmpty?: boolean;
}>> {
  return postApi("/api/v1/ai/chat", input, { authenticated: false });
}
