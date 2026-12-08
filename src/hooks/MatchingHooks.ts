import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHasValidAuthSession } from "@/lib/auth-session";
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
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: [
            "matching",
            "nearby",
            params?.latitude ?? null,
            params?.longitude ?? null,
            params?.serviceId ?? null,
            params?.radius ?? null,
        ],
        queryFn: ({ signal }) =>
            findNearbyProviders(params as NonNullable<typeof params>, signal),
        enabled:
            hasValidSession &&
            !!params &&
            Number.isFinite(params.latitude) &&
            Number.isFinite(params.longitude) &&
            !!params.serviceId,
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
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["matching", "tracking", bookingId],
        queryFn: () => getBookingTracking(bookingId as string),
        enabled: hasValidSession && !!bookingId,
        refetchInterval: hasValidSession ? (refetchInterval ?? false) : false,
    });
};

export const useProviderLocation = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["provider", "location"],
        queryFn: getProviderLocation,
        enabled: hasValidSession,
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
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["provider", "matching-availability"],
        queryFn: getProviderMatchingAvailability,
        enabled: hasValidSession,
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
