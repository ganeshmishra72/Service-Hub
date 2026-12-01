export type BookingStatus =
    | "REQUESTED"
    | "MATCHING"
    | "PROVIDER_ASSIGNED"
    | "ACCEPTED"
    | "ON_THE_WAY"
    | "ARRIVED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED"
    | "REJECTED"
    | "FAILED";

export interface CreateBookingRequest {
    serviceId: string;
    addressId: string;
    /** ISO-8601 date-time string */
    scheduledAt: string;
    problemDescription?: string;
    problemImageUrl?: string;
}

export interface CancelBookingRequest {
    reason?: string;
}

export interface BookingResponse {
    id: string;
    customerId: string;
    providerId: string | null;
    serviceId: string;
    addressId: string;
    status: BookingStatus;
    scheduledAt: string;
    problemDescription: string | null;
    problemImageUrl: string | null;
    estimatedPrice: number | null;
    finalPrice: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface BookingStatusHistoryResponse {
    id: string;
    bookingId: string;
    oldStatus: BookingStatus | null;
    newStatus: BookingStatus;
    changedBy: string | null;
    note: string | null;
    createdAt: string;
}
