import apicall from "@/config/APIConfig";
import type { BookingResponse } from "@/types/booking";
import type { AddressResponse } from "@/types/address";
import type { CustomerProfileResponseData } from "@/types/customer";
import type { ProviderProfileResponse } from "@/types/provider";
import type { PageResponse } from "@/types/notification";

// --- Admin booking oversight (BOOKING-SERVICE /api/v1/admin/bookings) ---

export const getAllBookingsAdmin = async (): Promise<BookingResponse[]> => {
    const response = await apicall.get<BookingResponse[]>("/admin/bookings");
    return response.data;
};

export const getAdminBookingById = async (id: string): Promise<BookingResponse> => {
    const response = await apicall.get<BookingResponse>(`/admin/bookings/${id}`);
    return response.data;
};

// --- Admin provider verification (USER-SERVICE /api/v1/admin/providers) ---

export type VerificationDecision = "PENDING" | "VERIFIED" | "REJECTED";

export const updateProviderVerification = async (
    profileId: string,
    status: VerificationDecision
): Promise<ProviderProfileResponse> => {
    const response = await apicall.patch<ProviderProfileResponse>(
        `/admin/providers/${profileId}/verification`,
        { status }
    );
    return response.data;
};

// --- Admin review moderation (REVIEW-SERVICE /api/v1/admin) ---

export type ReportStatus = "PENDING" | "REVIEWED" | "DISMISSED" | "ACTION_TAKEN";

export interface ReviewReportResponse {
    id: string;
    reviewId: string;
    reportedBy: string;
    reason: string;
    description: string | null;
    status: ReportStatus;
    createdAt: string;
}

export interface ReviewModerationItem {
    id: string;
    bookingId: string;
    customerId: string;
    providerId: string;
    serviceId: string;
    rating: number;
    comment: string | null;
    status: string;
    imageUrls: string[];
    createdAt: string;
    updatedAt: string;
}

export const getReviewReports = async (
    status: ReportStatus = "PENDING",
    params?: { page?: number; size?: number }
): Promise<PageResponse<ReviewReportResponse>> => {
    const response = await apicall.get<PageResponse<ReviewReportResponse>>(
        "/admin/review-reports",
        {
            params: {
                status,
                ...(params?.page !== undefined ? { page: params.page } : {}),
                ...(params?.size !== undefined ? { size: params.size } : {}),
            },
        }
    );
    return response.data;
};

export const hideReview = async (id: string): Promise<ReviewModerationItem> => {
    const response = await apicall.patch<ReviewModerationItem>(`/admin/reviews/${id}/hide`);
    return response.data;
};

export const publishReview = async (id: string): Promise<ReviewModerationItem> => {
    const response = await apicall.patch<ReviewModerationItem>(`/admin/reviews/${id}/publish`);
    return response.data;
};

export const resolveReviewReport = async (
    id: string,
    status: Exclude<ReportStatus, "PENDING">
): Promise<ReviewReportResponse> => {
    const response = await apicall.patch<ReviewReportResponse>(
        `/admin/review-reports/${id}`,
        { status }
    );
    return response.data;
};

// --- Admin service pricing (SERVICE-CATALOG /api/v1/services/{id}/pricing) ---

export type PriceUnit = "FIXED" | "HOURLY" | "PER_UNIT" | "INSPECTION_BASED";

export interface ServicePricingResponse {
    id: string;
    serviceId: string;
    minPrice: number;
    maxPrice: number;
    priceUnit: PriceUnit;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UpdateServicePricingRequest {
    minPrice: number;
    maxPrice: number;
    priceUnit: PriceUnit;
    isActive?: boolean;
}

export const getServicePricing = async (
    serviceId: string
): Promise<ServicePricingResponse> => {
    const response = await apicall.get<ServicePricingResponse>(
        `/services/${serviceId}/pricing`
    );
    return response.data;
};

export const createServicePricing = async (
    serviceId: string,
    request: UpdateServicePricingRequest
): Promise<ServicePricingResponse> => {
    const response = await apicall.post<ServicePricingResponse>(
        `/services/${serviceId}/pricing`,
        request
    );
    return response.data;
};

export const updateServicePricing = async (
    serviceId: string,
    request: UpdateServicePricingRequest
): Promise<ServicePricingResponse> => {
    const response = await apicall.put<ServicePricingResponse>(
        `/services/${serviceId}/pricing`,
        request
    );
    return response.data;
};

// --- Admin customer management (USER-SERVICE /api/v1/admin/customers & REVIEW-SERVICE) ---

export const getAdminCustomerAddresses = async (
    customerIdOrUserId: string
): Promise<AddressResponse[]> => {
    const response = await apicall.get<AddressResponse[]>(
        `/admin/customers/${customerIdOrUserId}/addresses`
    );
    return response.data;
};

export const updateCustomerVerification = async (
    customerId: string,
    status: VerificationDecision
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.patch<CustomerProfileResponseData>(
        `/admin/customers/${customerId}/verification`,
        { status }
    );
    return response.data;
};

export const updateCustomerStatus = async (
    customerId: string,
    payload: { active: boolean; reason?: string }
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.patch<CustomerProfileResponseData>(
        `/admin/customers/${customerId}/status`,
        payload
    );
    return response.data;
};

export const updateCustomerProfileAdmin = async (
    customerId: string,
    payload: { firstName: string; lastName: string; phone: string; bio: string }
): Promise<CustomerProfileResponseData> => {
    const response = await apicall.put<CustomerProfileResponseData>(
        `/admin/customers/${customerId}`,
        payload
    );
    return response.data;
};

export const getAdminCustomerReviews = async (
    customerUserId: string
): Promise<ReviewModerationItem[]> => {
    const response = await apicall.get<ReviewModerationItem[]>(
        `/admin/customers/${customerUserId}/reviews`
    );
    return response.data;
};

export const getAdminCustomerReports = async (
    customerUserId: string
): Promise<ReviewReportResponse[]> => {
    const response = await apicall.get<ReviewReportResponse[]>(
        `/admin/customers/${customerUserId}/review-reports`
    );
    return response.data;
};
