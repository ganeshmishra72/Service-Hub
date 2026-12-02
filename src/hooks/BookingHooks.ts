import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useHasValidAuthSession } from "@/lib/auth-session";
import {
    acceptBooking,
    cancelBooking,
    completeBooking,
    createBooking,
    getBookingById,
    getBookingHistory,
    getMyBookings,
    getProviderBookings,
    getProviderEarnings,
    getProviderPerformance,
    markBookingArrived,
    markBookingOnTheWay,
    rejectBooking,
    startBooking,
} from "@/service/BookingService";

export const useMyBookings = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["bookings", "me"],
        queryFn: getMyBookings,
        enabled: hasValidSession,
        retry: 1,
    });
};

export const useBooking = (id: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["bookings", id],
        queryFn: () => getBookingById(id as string),
        enabled: hasValidSession && !!id,
        retry: 1,
    });
};

export const useBookingHistory = (id: string | null) => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["bookings", id, "history"],
        queryFn: () => getBookingHistory(id as string),
        enabled: hasValidSession && !!id,
        retry: 1,
    });
};

export const useProviderBookings = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["provider", "bookings"],
        queryFn: getProviderBookings,
        enabled: hasValidSession,
        retry: 1,
    });
};

const useInvalidateBookings = () => {
    const queryClient = useQueryClient();
    return () => {
        queryClient.invalidateQueries({ queryKey: ["bookings"] });
        queryClient.invalidateQueries({ queryKey: ["provider", "bookings"] });
    };
};

export const useCreateBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({
        mutationFn: createBooking,
        onSuccess: () => invalidate(),
    });
};

export const useCancelBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({
        mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
            cancelBooking(id, reason !== undefined ? { reason } : undefined),
        onSuccess: () => invalidate(),
    });
};

export const useAcceptBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({ mutationFn: acceptBooking, onSuccess: () => invalidate() });
};

export const useRejectBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({
        mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
            rejectBooking(id, reason !== undefined ? { reason } : undefined),
        onSuccess: () => invalidate(),
    });
};

export const useMarkBookingOnTheWay = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({ mutationFn: markBookingOnTheWay, onSuccess: () => invalidate() });
};

export const useMarkBookingArrived = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({ mutationFn: markBookingArrived, onSuccess: () => invalidate() });
};

export const useStartBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({ mutationFn: startBooking, onSuccess: () => invalidate() });
};

export const useCompleteBooking = () => {
    const invalidate = useInvalidateBookings();
    return useMutation({
        mutationFn: ({ id, finalPrice }: { id: string; finalPrice?: number }) =>
            completeBooking(id, finalPrice),
        onSuccess: () => invalidate(),
    });
};

export const useProviderEarnings = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["provider", "earnings"],
        queryFn: getProviderEarnings,
        enabled: hasValidSession,
        retry: 1,
    });
};

export const useProviderPerformance = () => {
    const hasValidSession = useHasValidAuthSession();
    return useQuery({
        queryKey: ["provider", "performance"],
        queryFn: getProviderPerformance,
        enabled: hasValidSession,
        retry: 1,
    });
};
