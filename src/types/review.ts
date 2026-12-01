export type ReviewStatus = "PUBLISHED" | "HIDDEN" | "FLAGGED";

export interface CreateReviewRequest {
    bookingId: string;
    rating: number;
    comment?: string;
    imageUrls?: string[];
}

export interface UpdateReviewRequest {
    rating: number;
    comment?: string;
}

export interface ReviewResponse {
    id: string;
    bookingId: string;
    customerId: string;
    providerId: string;
    serviceId: string;
    rating: number;
    comment: string | null;
    status: ReviewStatus;
    imageUrls: string[];
    createdAt: string;
    updatedAt: string;
}

export interface ProviderRatingResponse {
    providerId: string;
    averageRating: number;
    totalReviews: number;
    /** Keys 1..5, zero-filled. */
    ratingDistribution: Record<string, number>;
}

export interface CreateReviewReportRequest {
    reason: string;
    description?: string;
}

export interface ReviewReportResponse {
    id: string;
    reviewId: string;
    reporterId: string;
    reason: string;
    description: string | null;
    status: string;
    createdAt: string;
}
