import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHasValidAuthSession } from "@/lib/auth-session";
import {
    createServicePricing,
    getAdminBookingById,
    getAdminCustomerAddresses,
    getAdminCustomerReports,
    getAdminCustomerReviews,
    getAllBookingsAdmin,
    getReviewReports,
    getServicePricing,
    hideReview,
    publishReview,
    resolveReviewReport,
    updateCustomerProfileAdmin,
    updateCustomerStatus,
    updateCustomerVerification,
    updateProviderVerification,
    updateServicePricing,
    type ReportStatus,
    type VerificationDecision,
} from "@/service/AdminService";

const ADMIN_KEY = "admin";

export const useAdminBookings = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "bookings"],
        queryFn: getAllBookingsAdmin,
        enabled: hasValidSession,
        refetchInterval: hasValidSession ? 30_000 : false,
    });
};

export const useAdminBooking = (id: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "bookings", id],
        queryFn: () => getAdminBookingById(id as string),
        enabled: hasValidSession && !!id,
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

export const useAdminCustomerAddresses = (customerIdOrUserId: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "customers", customerIdOrUserId, "addresses"],
        queryFn: () => getAdminCustomerAddresses(customerIdOrUserId as string),
        enabled: hasValidSession && !!customerIdOrUserId,
    });
};

export const useAdminCustomerReviews = (customerUserId: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "customers", customerUserId, "reviews"],
        queryFn: () => getAdminCustomerReviews(customerUserId as string),
        enabled: hasValidSession && !!customerUserId,
    });
};

export const useAdminCustomerReports = (customerUserId: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [ADMIN_KEY, "customers", customerUserId, "review-reports"],
        queryFn: () => getAdminCustomerReports(customerUserId as string),
        enabled: hasValidSession && !!customerUserId,
    });
};

const useInvalidateCustomers = () => {
    const queryClient = useQueryClient();
    return () => {
        queryClient.invalidateQueries({ queryKey: ["customerProfiles"] });
        queryClient.invalidateQueries({ queryKey: [ADMIN_KEY, "customers"] });
        queryClient.invalidateQueries({ queryKey: ["customer-profile"] });
    };
};

export const useUpdateCustomerVerification = () => {
    const invalidate = useInvalidateCustomers();
    return useMutation({
        mutationFn: ({ customerId, status }: { customerId: string; status: VerificationDecision }) =>
            updateCustomerVerification(customerId, status),
        onSuccess: () => invalidate(),
    });
};

export const useUpdateCustomerStatus = () => {
    const invalidate = useInvalidateCustomers();
    return useMutation({
        mutationFn: ({
            customerId,
            active,
            reason,
        }: {
            customerId: string;
            active: boolean;
            reason?: string;
        }) => updateCustomerStatus(customerId, { active, reason }),
        onSuccess: () => invalidate(),
    });
};

export const useUpdateCustomerProfileAdmin = () => {
    const invalidate = useInvalidateCustomers();
    return useMutation({
        mutationFn: ({
            customerId,
            payload,
        }: {
            customerId: string;
            payload: { firstName: string; lastName: string; phone: string; bio: string };
        }) => updateCustomerProfileAdmin(customerId, payload),
        onSuccess: () => invalidate(),
    });
};
