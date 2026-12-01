import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/store/AuthStore";
import {
    deleteNotification,
    getMyNotifications,
    getUnreadCount,
    markAllNotificationsAsRead,
    markNotificationAsRead,
} from "@/service/NotificationService";

export const useMyNotifications = (params?: {
    page?: number;
    size?: number;
    unreadOnly?: boolean;
}) => {
    const token = useAuthStore((state) => state.accessToken);
    const { page = 0, size = 20, unreadOnly = false } = params ?? {};
    return useQuery({
        queryKey: ["notifications", { page, size, unreadOnly }],
        queryFn: () => getMyNotifications({ page, size, unreadOnly }),
        enabled: !!token,
        retry: 1,
        refetchOnWindowFocus: false,
    });
};

export const useUnreadCount = () => {
    const token = useAuthStore((state) => state.accessToken);
    return useQuery({
        queryKey: ["notifications", "unread-count"],
        queryFn: getUnreadCount,
        enabled: !!token,
        retry: 1,
        refetchInterval: 60_000,
        refetchOnWindowFocus: false,
    });
};

const useInvalidateNotifications = () => {
    const queryClient = useQueryClient();
    return () => {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };
};

export const useMarkNotificationAsRead = () => {
    const invalidate = useInvalidateNotifications();
    return useMutation({
        mutationFn: markNotificationAsRead,
        onSuccess: () => invalidate(),
    });
};

export const useMarkAllNotificationsAsRead = () => {
    const invalidate = useInvalidateNotifications();
    return useMutation({
        mutationFn: markAllNotificationsAsRead,
        onSuccess: () => invalidate(),
    });
};

export const useDeleteNotification = () => {
    const invalidate = useInvalidateNotifications();
    return useMutation({
        mutationFn: deleteNotification,
        onSuccess: () => invalidate(),
    });
};
