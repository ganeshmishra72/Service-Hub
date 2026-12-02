import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHasValidAuthSession } from "@/lib/auth-session";
import {
    createServicePricing,
    getAdminBookingById,
    getAllBookingsAdmin,
    getReviewReports,
    getServicePricing,
    hideReview,
    publishReview,
    resolveReviewReport,
    updateProviderVerification,
    updateServicePricing,
    type ReportStatus,
} from "@/service/AdminService";

const ADMIN_KEY = "admin";

export const useAdminBookings = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "bookings"],
        queryFn: getAllBookingsAdmin,
        enabled: hasValidSession,
        retry: 1,
        refetchInterval: hasValidSession ? 30_000 : false,
    });
};

export const useAdminBooking = (id: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "bookings", id],
        queryFn: () => getAdminBookingById(id as string),
        enabled: hasValidSession && !!id,
        retry: 1,
    });
};

export const useUpdateProviderVerification = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            profileId,
            status,
        }: {
            profileId: string;
            status: "PENDING" | "VERIFIED" | "REJECTED";
        }) => updateProviderVerification(profileId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providers"] });
            queryClient.invalidateQueries({ queryKey: [ADMIN_KEY] });
        },
    });
};

export const useReviewReports = (status: ReportStatus = "PENDING") => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "review-reports", status],
        queryFn: () => getReviewReports(status),
        enabled: hasValidSession,
        retry: 1,
    });
};

const useInvalidateReports = () => {
    const queryClient = useQueryClient();
    return () => {
        queryClient.invalidateQueries({ queryKey: [ADMIN_KEY, "review-reports"] });
        queryClient.invalidateQueries({ queryKey: ["reviews"] });
    };
};

export const useHideReview = () => {
    const invalidate = useInvalidateReports();
    return useMutation({ mutationFn: hideReview, onSuccess: () => invalidate() });
};

export const usePublishReview = () => {
    const invalidate = useInvalidateReports();
    return useMutation({ mutationFn: publishReview, onSuccess: () => invalidate() });
};

export const useResolveReviewReport = () => {
    const invalidate = useInvalidateReports();
    return useMutation({
        mutationFn: ({
            id,
            status,
        }: {
            id: string;
            status: Exclude<ReportStatus, "PENDING">;
        }) => resolveReviewReport(id, status),
        onSuccess: () => invalidate(),
    });
};

export const useServicePricing = (serviceId: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "pricing", serviceId],
        queryFn: () => getServicePricing(serviceId as string),
        enabled: hasValidSession && !!serviceId,
        retry: 1,
    });
};

export const useSaveServicePricing = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            serviceId,
            request,
            exists,
        }: {
            serviceId: string;
            request: Parameters<typeof updateServicePricing>[1];
            exists: boolean;
        }) =>
            exists
                ? updateServicePricing(serviceId, request)
                : createServicePricing(serviceId, request),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({
                queryKey: [ADMIN_KEY, "pricing", variables.serviceId],
            });
        },
    });
};
