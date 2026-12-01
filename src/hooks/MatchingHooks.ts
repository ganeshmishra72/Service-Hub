import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/store/AuthStore";
import {
    acceptMatch,
    findNearbyProviders,
    getBookingTracking,
    getProviderLocation,
    getProviderMatchingAvailability,
    matchBooking,
    rejectMatch,
    updateProviderLocation,
    updateProviderMatchingAvailability,
} from "@/service/MatchingService";

export const useNearbyProviders = (
    params: { latitude: number; longitude: number; serviceId: string; radius?: number } | null
) => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["matching", "nearby", params],
        queryFn: () =>
            findNearbyProviders(params as NonNullable<typeof params>),
        enabled:
            !!token &&
            !!params &&
            Number.isFinite(params.latitude) &&
            Number.isFinite(params.longitude) &&
            !!params.serviceId,
        retry: 1,
        staleTime: 30_000,
    });
};

export const useMatchBooking = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({
            bookingId,
            request,
        }: {
            bookingId: string;
            request?: Parameters<typeof matchBooking>[1];
        }) => matchBooking(bookingId, request),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["matching", variables.bookingId] });
        },
    });
};

export const useAcceptMatch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: acceptMatch,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["matching"] });
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
        },
    });
};

export const useRejectMatch = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: rejectMatch,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["matching"] });
            queryClient.invalidateQueries({ queryKey: ["bookings"] });
        },
    });
};

/** Poll-friendly tracking query; callers control refetchInterval. */
export const useBookingTracking = (bookingId: string | null, refetchInterval?: number | false) => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["matching", "tracking", bookingId],
        queryFn: () => getBookingTracking(bookingId as string),
        enabled: !!token && !!bookingId,
        retry: 1,
        refetchInterval: refetchInterval ?? false,
    });
};

export const useProviderLocation = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["provider", "location"],
        queryFn: getProviderLocation,
        enabled: !!token,
        retry: 1,
    });
};

export const useUpdateProviderLocation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateProviderLocation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["provider", "location"] });
        },
    });
};

export const useProviderMatchingAvailability = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["provider", "matching-availability"],
        queryFn: getProviderMatchingAvailability,
        enabled: !!token,
        retry: 1,
    });
};

export const useUpdateProviderMatchingAvailability = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateProviderMatchingAvailability,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["provider", "matching-availability"] });
            queryClient.invalidateQueries({ queryKey: ["provider", "location"] });
        },
    });
};
