import apicall from "@/config/APIConfig";
import { PageResponse } from "@/types/notification";
import {
    CreateReviewReportRequest,
    CreateReviewRequest,
    ProviderRatingResponse,
    ReviewReportResponse,
    ReviewResponse,
    UpdateReviewRequest,
} from "@/types/review";

export const createReview = async (
    request: CreateReviewRequest
): Promise<ReviewResponse> => {
    const response = await apicall.post<ReviewResponse>("/reviews", request);
    return response.data;
};

export const getMyReviews = async (params?: {
    page?: number;
    size?: number;
}): Promise<PageResponse<ReviewResponse>> => {
    const response = await apicall.get<PageResponse<ReviewResponse>>("/reviews/my", {
        params: {
            ...(params?.page !== undefined ? { page: params.page } : {}),
            ...(params?.size !== undefined ? { size: params.size } : {}),
        },
    });
    return response.data;
};

export const getReviewById = async (id: string): Promise<ReviewResponse> => {
    const response = await apicall.get<ReviewResponse>(`/reviews/${id}`);
    return response.data;
};

export const updateReview = async (
    id: string,
    request: UpdateReviewRequest
): Promise<ReviewResponse> => {
    const response = await apicall.put<ReviewResponse>(`/reviews/${id}`, request);
    return response.data;
};

export const deleteReview = async (id: string): Promise<void> => {
    await apicall.delete(`/reviews/${id}`);
};

export const reportReview = async (
    id: string,
    request: CreateReviewReportRequest
): Promise<ReviewReportResponse> => {
    const response = await apicall.post<ReviewReportResponse>(
        `/reviews/${id}/reports`,
        request
    );
    return response.data;
};

export const getProviderReviews = async (
    providerId: string,
    params?: { page?: number; size?: number }
): Promise<PageResponse<ReviewResponse>> => {
    const response = await apicall.get<PageResponse<ReviewResponse>>(
        `/providers/${providerId}/reviews`,
        {
            params: {
                ...(params?.page !== undefined ? { page: params.page } : {}),
                ...(params?.size !== undefined ? { size: params.size } : {}),
            },
        }
    );
    return response.data;
};

export const getProviderRating = async (
    providerId: string
): Promise<ProviderRatingResponse> => {
    const response = await apicall.get<ProviderRatingResponse>(
        `/providers/${providerId}/rating`
    );
    return response.data;
};
