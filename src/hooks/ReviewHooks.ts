import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHasValidAuthSession } from "@/lib/auth-session";
import {
    createReview,
    deleteReview,
    getMyReviews,
    getProviderRating,
    getProviderReviews,
    reportReview,
    updateReview,
} from "@/service/ReviewService";

export const useMyReviews = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["reviews", "me"],
        queryFn: () => getMyReviews(),
        enabled: hasValidSession,
        retry: 1,
    });
};

export const useProviderReviews = (providerId: string | null) => {
    return useQuery({
        // Public endpoint: no auth gate so provider detail pages work logged-out.
        queryKey: ["reviews", "provider", providerId],
        queryFn: () => getProviderReviews(providerId as string),
        enabled: !!providerId,
        retry: 1,
    });
};

export const useProviderRating = (providerId: string | null) => {
    return useQuery({
        queryKey: ["reviews", "provider", providerId, "rating"],
        queryFn: () => getProviderRating(providerId as string),
        enabled: !!providerId,
        retry: 1,
    });
};

export const useCreateReview = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createReview,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reviews"] });
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
        },
    });
};

export const useUpdateReview = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            id,
            request,
        }: {
            id: string;
            request: Parameters<typeof updateReview>[1];
        }) => updateReview(id, request),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reviews"] });
        },
    });
};

export const useDeleteReview = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteReview,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reviews"] });
        },
    });
};

export const useReportReview = () => {
    return useMutation({
        mutationFn: ({
            id,
            request,
        }: {
            id: string;
            request: Parameters<typeof reportReview>[1];
        }) => reportReview(id, request),
    });
};
