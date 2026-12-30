/** Canonical API DTO types mirroring `Server/src/modules/shared/dto.ts`. */

export type BookingStatus = "Pending" | "Confirmed" | "Rejected" | "Cancelled";
export type EventProgress =
  | "Not Applicable"
  | "Not Started"
  | "Preparation"
  | "In Progress"
  | "Completed";
export type AttemptStatus = "Pending" | "Paid" | "Failed" | "Refunded";
export type BookingPaymentOutcome = "Awaiting Payment" | "Paid";
export type PackageAvailabilityStatus = "Available" | "Unavailable";
export type PackageVisibility = "Visible" | "Hidden";
export type ReadState = "Unread" | "Read";
export type UserRole = "Customer" | "Catering Manager" | "Admin";
export type ManagerAccessStatus = "Pending" | "Approved" | "Rejected";

export type BookingDto = {
  readonly id: string;
  readonly bookingReference: string;
  readonly customerId: string;
  readonly managerId: string;
  readonly packageId: string;
  readonly pricingSnapshot: {
    readonly pricePerPerson: string;
    readonly guestCount: number;
    readonly totalAmount: string;
    readonly currency: string;
    readonly calculatedAt: string;
  };
  readonly event: {
    readonly eventDate: string;
    readonly eventType: string;
    readonly location: string;
    readonly specialRequirements?: string;
  };
  readonly bookingStatus: BookingStatus;
  readonly eventProgress: EventProgress;
  readonly bookingPaymentOutcome: BookingPaymentOutcome;
  readonly verifiedPayment?: {
    readonly paymentAttemptId: string;
    readonly amount: string;
    readonly verifiedAt: string;
  };
  readonly packageSnapshot: {
    readonly packageName: string;
    readonly description?: string;
    readonly categoryName?: string;
    readonly menuItems: readonly {
      readonly menuItemId: string;
      readonly name: string;
      readonly foodCategory: string;
      readonly description?: string;
      readonly price?: string;
    }[];
    readonly managerBusiness?: Readonly<Record<string, string>>;
  };
  readonly customerSnapshot?: Readonly<Record<string, string>>;
  readonly bookingStatusHistory?: readonly {
    readonly from: string | null;
    readonly to: string;
    readonly changedAt: string;
    readonly changedBy: string;
  }[];
  readonly eventProgressHistory?: readonly {
    readonly from: string | null;
    readonly to: string;
    readonly changedAt: string;
    readonly changedBy: string;
  }[];
  readonly createdAt: string;
  readonly updatedAt: string;
};

/** Response returned by `POST /api/v1/bookings` after a booking request is created. */
export type BookingCreatedDto = {
  readonly bookingId: string;
  readonly bookingReference: string;
  readonly bookingStatus: BookingStatus;
  readonly eventProgress: EventProgress;
  readonly pricingSnapshot: BookingDto["pricingSnapshot"];
};

export type PaymentAttemptDto = {
  readonly id: string;
  readonly internalTransactionId: string;
  readonly bookingId: string;
  readonly customerId: string;
  readonly managerId: string;
  readonly amount: string;
  readonly currency: string;
  readonly provider: string;
  readonly providerSessionId?: string;
  readonly providerTransactionId?: string;
  readonly paymentMethod?: string;
  readonly attemptStatus: AttemptStatus;
  readonly initiatedAt: string;
  readonly verifiedAt?: string;
  readonly failedAt?: string;
  readonly verification?: {
    readonly verifiedByBackend?: boolean;
    readonly verifiedAmount?: string;
    readonly bookingReferenceChecked?: boolean;
    readonly internalIdMatched?: boolean;
  };
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type AdminPaymentAttemptDto = PaymentAttemptDto & {
  readonly customer?: {
    readonly id: string;
    readonly name: string;
    readonly email: string;
  };
};

export type AdminBookingDetailDto = BookingDto & {
  readonly paymentAttempts: readonly PaymentAttemptDto[];
};

export type WishlistPackageDto = {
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

export type WishlistItemDto = {
  readonly packageId: string;
  readonly savedAt: string;
  readonly package: WishlistPackageDto | null;
  readonly unavailableReason?: string;
};

export type WishlistAddResultDto = {
  readonly packageId: string;
  readonly saved: boolean;
  readonly alreadySaved: boolean;
};

export type BookingIssueStatus = "Open" | "Resolved";

export type BookingIssueStatusHistoryEntryDto = {
  readonly from: BookingIssueStatus;
  readonly to: BookingIssueStatus;
  readonly changedBy: string;
  readonly changedAt: string;
};

export type BookingIssueAdminNoteDto = {
  readonly note: string;
  readonly recordedBy: string;
  readonly recordedAt: string;
};

export type BookingIssueBookingSummaryDto = {
  readonly id: string;
  readonly bookingReference: string;
  readonly customerName?: string;
  readonly packageName: string;
  readonly eventDate: string;
  readonly bookingStatus: BookingStatus;
  readonly eventProgress: EventProgress;
  readonly bookingPaymentOutcome: BookingPaymentOutcome;
};

export type BookingIssueDto = {
  readonly id: string;
  readonly bookingId: string;
  readonly customerId: string;
  readonly description: string;
  readonly status: BookingIssueStatus;
  readonly resolvedAt?: string;
  readonly resolvedBy?: string;
  readonly statusHistory: readonly BookingIssueStatusHistoryEntryDto[];
  readonly adminNotes: readonly BookingIssueAdminNoteDto[];
  readonly booking?: BookingIssueBookingSummaryDto;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type BookingIssueCreatedDto = {
  readonly id: string;
  readonly bookingId: string;
  readonly description: string;
  readonly createdAt: string;
};

export type NotificationDto = {
  readonly id: string;
  readonly customerId: string;
  readonly eventType: string;
  readonly message: string;
  readonly readState: ReadState;
  readonly readAt?: string;
  readonly context?: {
    readonly bookingId?: string;
    readonly paymentAttemptId?: string;
  };
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type ReviewDto = {
  readonly id: string;
  readonly bookingId: string;
  readonly customerId: string;
  readonly packageId?: string;
  readonly managerId?: string;
  readonly rating: number;
  readonly text?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type PublicTestimonialDto = {
  readonly rating: number;
  readonly text?: string;
  readonly attribution: "CaterPro Customer";
  readonly publishedAt: string;
};

export type AdminReviewPublicationDto = {
  readonly isPublished: boolean;
  readonly publishedAt?: string;
  readonly unpublishedAt?: string;
};

export type AdminReviewDto = {
  readonly id: string;
  readonly rating: number;
  readonly text?: string;
  readonly bookingReference?: string;
  readonly packageName?: string;
  readonly publication: AdminReviewPublicationDto;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type TestimonialPublicationDto = {
  readonly reviewId: string;
  readonly isPublished: boolean;
  readonly publishedAt?: string;
  readonly unpublishedAt?: string;
};

export type ProfileDto = {
  readonly id: string;
  readonly name?: string;
  readonly email?: string;
  readonly profile?: {
    readonly contactNumber?: string;
    readonly address?: string;
    readonly imageUrl?: string;
  };
  readonly businessProfile?: {
    readonly businessName?: string;
    readonly description?: string;
    readonly contactNumber?: string;
    readonly address?: string;
    readonly imageUrl?: string;
  };
};

export type CountBucket = { readonly key: string; readonly count: number };
export type MonthlyRevenueBucket = {
  readonly month: string;
  readonly revenueReceived: string;
  readonly successfulTransactions: number;
};

export type CustomerDashboardDto = {
  readonly totalBookings: number;
  readonly pendingRequests: number;
  readonly confirmedBookings: number;
  readonly completedEvents: number;
  readonly totalAmountPaid: string;
  readonly recentBookings: readonly BookingDto[];
  readonly bookingStatusDistribution: readonly CountBucket[];
  readonly eventProgressDistribution: readonly CountBucket[];
  readonly monthlyRevenue: readonly MonthlyRevenueBucket[];
};

export type ManagerDashboardDto = {
  readonly totalPackages: number;
  readonly totalBookingRequests: number;
  readonly confirmedBookings: number;
  readonly completedEvents: number;
  readonly revenueReceived: string;
  readonly completedBookingsAwaitingPayment: number;
  readonly recentBookings: readonly BookingDto[];
  readonly paymentSummary: {
    readonly revenueReceived: string;
    readonly successfulTransactions: number;
    readonly failedAttempts: number;
    readonly attemptStatusDistribution: readonly CountBucket[];
  };
  readonly bookingStatusDistribution: readonly CountBucket[];
  readonly eventProgressDistribution: readonly CountBucket[];
  readonly monthlyRevenue: readonly MonthlyRevenueBucket[];
  readonly popularPackages: readonly {
    readonly packageId: string;
    readonly packageName: string;
    readonly bookingCount: number;
  }[];
};

export type AdminDashboardDto = {
  readonly totalCustomers: number;
  readonly totalManagers: number;
  readonly totalPackages: number;
  readonly totalBookings: number;
  readonly totalBookingsByManager: readonly {
    readonly managerId: string;
    readonly totalBookings: number;
  }[];
  readonly totalCompletedEvents: number;
  readonly revenueReceived: string;
  readonly awaitingPaymentSummary: { readonly count: number };
  readonly failedAttemptsSummary: { readonly count: number };
  readonly bookingStatusDistribution: readonly CountBucket[];
  readonly eventProgressDistribution: readonly CountBucket[];
  readonly attemptStatusDistribution: readonly CountBucket[];
  readonly monthlyRevenue: readonly MonthlyRevenueBucket[];
  readonly popularPackages: readonly {
    readonly packageId: string;
    readonly packageName: string;
    readonly bookingCount: number;
  }[];
};

export type PackageDto = {
  readonly id: string;
  readonly managerId: string;
  readonly categoryId: string;
  readonly name: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly images: readonly string[];
  readonly pricePerPerson: string;
  readonly minimumGuestCount: number;
  readonly menuItems: readonly {
    readonly menuItemId: string;
    readonly name: string;
    readonly foodCategory: string;
    readonly description?: string;
    readonly imageUrl?: string;
    /** Informational item price in BDT; never part of the package price. */
    readonly price?: string;
  }[];
  readonly additionalInformation?: string;
  readonly isFeatured?: boolean;
  readonly availabilityStatus: PackageAvailabilityStatus;
  readonly visibility: PackageVisibility;
  readonly createdAt: string;
  readonly updatedAt: string;
};

export type CategoryDto = {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly imageOrIcon?: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
};

export type UserSummaryDto = {
  readonly id: string;
  readonly name?: string;
  readonly email?: string;
  readonly role?: UserRole;
  readonly profile?: ProfileDto["profile"];
  readonly businessProfile?: ProfileDto["businessProfile"];
  readonly managerActive?: boolean;
};

export type AdminCustomerDetailDto = {
  readonly id: string;
  readonly name?: string;
  readonly email?: string;
  readonly profile?: ProfileDto["profile"];
  readonly bookingSummary: {
    readonly total: number;
    readonly pending: number;
    readonly confirmed: number;
    readonly completedEvents: number;
  };
};

export type AdminManagerDetailDto = {
  readonly id: string;
  readonly name?: string;
  readonly email?: string;
  readonly profile?: ProfileDto["profile"];
  readonly businessProfile?: ProfileDto["businessProfile"];
  readonly managerActive?: boolean;
  readonly packages: readonly PackageDto[];
  readonly bookings: readonly BookingDto[];
};

export type ManagerAccessRequestDto = {
  readonly id: string;
  readonly userId: string;
  readonly requestedRole: string;
  readonly status: ManagerAccessStatus;
  readonly submittedAt: string;
  readonly review?: {
    readonly decidedBy: string;
    readonly decidedAt: string;
  };
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly user?: UserSummaryDto;
};

export type PaymentInitiationDto = {
  readonly attemptId: string;
  readonly internalTransactionId: string;
  readonly amount: string;
  readonly currency: string;
  readonly provider: string;
  readonly attemptStatus: AttemptStatus;
  readonly paymentFlowDescriptor: {
    readonly checkoutUrl: string;
    readonly providerSessionId: string;
  };
};
